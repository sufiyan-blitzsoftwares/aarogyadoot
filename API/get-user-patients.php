<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once 'db.php';

function ensureColumnExists(mysqli $conn, string $table, string $column, string $definition, ?string $after = null): void
{
    $sql = "SELECT COUNT(*) AS c
            FROM information_schema.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE()
              AND TABLE_NAME = ?
              AND COLUMN_NAME = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ss", $table, $column);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();

    if ((int)($row['c'] ?? 0) > 0) {
        return;
    }

    $alterSql = "ALTER TABLE `$table` ADD COLUMN `$column` $definition";
    if ($after) {
        $alterSql .= " AFTER `$after`";
    }

    if (!$conn->query($alterSql)) {
        http_response_code(500);
        echo json_encode([
            'status' => 'error',
            'message' => "Failed to add missing column $column: " . $conn->error,
        ]);
        exit;
    }
}

ensureColumnExists($conn, 'user_master', 'adminPaymentAmount', 'DECIMAL(10,2) NULL', 'upiScannerPhoto');
ensureColumnExists($conn, 'user_master', 'adminPaymentScreenshot', 'VARCHAR(512) NULL', 'adminPaymentAmount');

$limit = 10;
$page = isset($_GET['page']) && is_numeric($_GET['page']) ? intval($_GET['page']) : 1;
$offset = ($page - 1) * $limit;
$searchString = isset($_GET['searchString']) ? trim($_GET['searchString']) : '';
$userId = isset($_GET['user_id']) && is_numeric($_GET['user_id']) ? intval($_GET['user_id']) : 0;

$searchColumns = [
    'u.user_id',
    'u.firstName',
    'u.middleName',
    'u.lastName',
    'u.mobileNumber',
    'u.email',
    'u.aarogyadootMemberId',
    'u.aarogyadootUserId',
    'u.addressLine1',
    'u.addressLine2',
    'u.taluka',
    'u.district',
    'u.pinCode',
    'u.city',
    'u.state',
    'u.userRole',
];

$params = ['user'];
$types = 's';
$facilityClause = "(
    NULLIF(TRIM(COALESCE(u.patientImage, '')), '') IS NOT NULL
    OR NULLIF(TRIM(COALESCE(u.hospitalBillPhoto, '')), '') IS NOT NULL
    OR NULLIF(TRIM(COALESCE(u.upiScannerPhoto, '')), '') IS NOT NULL
    OR NULLIF(TRIM(COALESCE(u.adminPaymentScreenshot, '')), '') IS NOT NULL
    OR u.adminPaymentAmount IS NOT NULL
)";

$whereClause = "WHERE u.userRole = ? AND $facilityClause";

if ($userId > 0) {
    $whereClause .= " AND u.user_id = ?";
    $params[] = $userId;
    $types .= 'i';
}

if (!empty($searchString)) {
    $searchLike = "%" . $searchString . "%";
    $searchParts = [];

    foreach ($searchColumns as $column) {
        $searchParts[] = "$column LIKE ?";
        $params[] = $searchLike;
        $types .= 's';
    }

    $whereClause .= " AND (" . implode(" OR ", $searchParts) . ")";
}

$sql = "
SELECT 
    u.*, 
    l.password,
    COALESCE(NULLIF(TRIM(u.aarogyadootMemberId), ''), 'NO') AS memberCode,
    (SELECT COUNT(*) 
     FROM vendor_service_appointment_master 
     WHERE status != 'Close' 
     AND user_id = u.user_id) AS appointmentCount
FROM user_master u
INNER JOIN login_master l ON l.login_id = u.login_id
$whereClause
ORDER BY u.added_at DESC
LIMIT ? OFFSET ?
";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    echo json_encode(["error" => $conn->error]);
    exit;
}

$params[] = $limit;
$params[] = $offset;
$types .= 'ii';

$stmt->bind_param($types, ...$params);
$stmt->execute();
$result = $stmt->get_result();

$users = [];
while ($row = $result->fetch_assoc()) {
    $users[] = $row;
}

$stmt->close();

$countSql = "
SELECT COUNT(*) AS total
FROM user_master u
$whereClause
";

$countStmt = $conn->prepare($countSql);

if (!$countStmt) {
    echo json_encode(["error" => $conn->error]);
    exit;
}

if (!empty($searchString)) {
    $countParams = ['user'];
    $countTypes = 's';

    if ($userId > 0) {
        $countParams[] = $userId;
        $countTypes .= 'i';
    }

    $countParams = array_merge($countParams, array_fill(0, count($searchColumns), $searchLike));
    $countTypes .= str_repeat('s', count($searchColumns));
    $countStmt->bind_param($countTypes, ...$countParams);
} else {
    $countParams = ['user'];
    $countTypes = 's';

    if ($userId > 0) {
        $countParams[] = $userId;
        $countTypes .= 'i';
    }

    $countStmt->bind_param($countTypes, ...$countParams);
}

$countStmt->execute();
$countResult = $countStmt->get_result();
$total = $countResult->fetch_assoc()['total'];

$countStmt->close();
$conn->close();

echo json_encode([
    "users" => $users,
    "total_count" => intval($total),
    "total_pages" => ceil($total / $limit),
    "current_page" => $page,
]);
