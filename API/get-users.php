<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

require_once 'db.php';

$limit = 10;
$page = isset($_GET['page']) && is_numeric($_GET['page']) ? intval($_GET['page']) : 1;
$offset = ($page - 1) * $limit;

$searchString = isset($_GET['searchString']) ? trim($_GET['searchString']) : '';

$searchColumns = [
    'u.user_id',
    'u.firstName',
    'u.middleName',
    'u.lastName',
    'u.mobileNumber',
    'u.email',
    'u.aarogyadootCardNumber',
    'u.aarogyadootMemberId',   // ✅ FIX
    'u.aarogyadootUserId',     // ✅ ADD
    'u.addressLine1',
    'u.addressLine2',
    'u.taluka',
    'u.district',
    'u.pinCode',
    'u.city',
    'u.state',
    'u.userRole'
];
$params = [];
$types = "";

$whereClause = "";

if (!empty($searchString)) {

    $searchLike = "%" . $searchString . "%";

    $searchParts = [];
    foreach ($searchColumns as $column) {
        $searchParts[] = "$column LIKE ?";
        $params[] = $searchLike;
        $types .= "s";
    }

    $whereClause = "WHERE (" . implode(" OR ", $searchParts) . ")";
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
$types .= "ii";

$stmt->bind_param($types, ...$params);

$stmt->execute();

$result = $stmt->get_result();

$users = [];

while ($row = $result->fetch_assoc()) {
    $users[] = $row;
}

$stmt->close();

# -----------------------------
# Count total records
# -----------------------------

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

    $countParams = array_fill(0, count($searchColumns), $searchLike);
    $countTypes = str_repeat("s", count($searchColumns));

    $countStmt->bind_param($countTypes, ...$countParams);
}

$countStmt->execute();

$countResult = $countStmt->get_result();

$total = $countResult->fetch_assoc()['total'];

$countStmt->close();
$conn->close();

$response = [
    "users" => $users,
    "total_count" => intval($total),
    "total_pages" => ceil($total / $limit),
    "current_page" => $page
];

echo json_encode($response);
