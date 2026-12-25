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

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['user_id']) || empty($data['user_id'])) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'User ID is required']);
    $conn->close();
    exit();
}

$user_id = (int) $data['user_id'];

$checkSql = "SELECT user_id FROM user_master WHERE user_id = ? LIMIT 1";
$checkStmt = $conn->prepare($checkSql);

if (!$checkStmt) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $conn->error]);
    $conn->close();
    exit();
}

$checkStmt->bind_param("i", $user_id);
$checkStmt->execute();
$checkResult = $checkStmt->get_result();

if ($checkResult->num_rows === 0) {
    $checkStmt->close();
    http_response_code(404);
    echo json_encode(['status' => 'error', 'message' => 'User not found']);
    $conn->close();
    exit();
}

$checkStmt->close();

$sql = "
    UPDATE user_master
    SET patientName = NULL,
        billAmount = NULL,
        relation = NULL,
        patientImage = NULL,
        hospitalName = NULL,
        hospitalPhone = NULL,
        hospitalBillPhoto = NULL,
        upiScannerPhoto = NULL,
        adminPaymentAmount = NULL,
        adminPaymentScreenshot = NULL,
        updated_at = CURRENT_TIMESTAMP
    WHERE user_id = ?
";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Database error: ' . $conn->error]);
    $conn->close();
    exit();
}

$stmt->bind_param("i", $user_id);

if (!$stmt->execute()) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Failed to delete patient facilities: ' . $stmt->error]);
    $stmt->close();
    $conn->close();
    exit();
}

$stmt->close();
$conn->close();

echo json_encode([
    'status' => 'success',
    'message' => 'Patient facilities deleted successfully',
]);
