<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

header("Content-Type: application/json");

require_once 'db.php';

function get_request_data(): array
{
    $postData = $_POST ?? [];
    if (!empty($postData)) {
        return $postData;
    }

    $raw = file_get_contents("php://input");
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

$data = get_request_data();
$vendor_id = isset($data['vendor_id']) ? (int) $data['vendor_id'] : 0;

if ($vendor_id <= 0) {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => 'Vendor ID is required.',
    ]);
    $conn->close();
    exit();
}

$checkSql = "SELECT vendor_id, login_id, vendorFirmName, vendorName FROM vendor_master WHERE vendor_id = ?";
$checkStmt = $conn->prepare($checkSql);

if (!$checkStmt) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Database error while preparing vendor lookup.',
    ]);
    $conn->close();
    exit();
}

$checkStmt->bind_param("i", $vendor_id);
$checkStmt->execute();
$result = $checkStmt->get_result();

if ($result->num_rows === 0) {
    http_response_code(404);
    echo json_encode([
        'status' => 'error',
        'message' => 'Vendor not found.',
    ]);
    $checkStmt->close();
    $conn->close();
    exit();
}

$vendor = $result->fetch_assoc();
$checkStmt->close();

$login_id = isset($vendor['login_id']) ? (int) $vendor['login_id'] : 0;

function table_exists(mysqli $conn, string $tableName): bool
{
    $stmt = $conn->prepare("SHOW TABLES LIKE ?");
    $stmt->bind_param("s", $tableName);
    $stmt->execute();
    $result = $stmt->get_result();
    $exists = $result->num_rows > 0;
    $stmt->close();

    return $exists;
}

try {
    $conn->begin_transaction();

    $deleteAppointmentsSql = "DELETE FROM vendor_service_appointment_master WHERE vendor_id = ?";
    $deleteAppointmentsStmt = $conn->prepare($deleteAppointmentsSql);
    if (!$deleteAppointmentsStmt) {
        throw new Exception('Failed to prepare appointment delete query.');
    }
    $deleteAppointmentsStmt->bind_param("i", $vendor_id);
    if (!$deleteAppointmentsStmt->execute()) {
        throw new Exception('Failed to delete related appointments: ' . $deleteAppointmentsStmt->error);
    }
    $deleteAppointmentsStmt->close();

    

    $deleteVendorSql = "DELETE FROM vendor_master WHERE vendor_id = ?";
    $deleteVendorStmt = $conn->prepare($deleteVendorSql);
    if (!$deleteVendorStmt) {
        throw new Exception('Failed to prepare vendor delete query.');
    }
    $deleteVendorStmt->bind_param("i", $vendor_id);
    if (!$deleteVendorStmt->execute()) {
        throw new Exception('Failed to delete vendor: ' . $deleteVendorStmt->error);
    }
    $deleteVendorStmt->close();

    if ($login_id > 0) {
        $deleteLoginSql = "DELETE FROM login_master WHERE login_id = ?";
        $deleteLoginStmt = $conn->prepare($deleteLoginSql);
        if (!$deleteLoginStmt) {
            throw new Exception('Failed to prepare login delete query.');
        }
        $deleteLoginStmt->bind_param("i", $login_id);
        if (!$deleteLoginStmt->execute()) {
            throw new Exception('Failed to delete linked login: ' . $deleteLoginStmt->error);
        }
        $deleteLoginStmt->close();
    }

    $conn->commit();

    $vendorLabel = $vendor['vendorFirmName'] ?: $vendor['vendorName'] ?: 'Vendor';

    echo json_encode([
        'status' => 'success',
        'message' => $vendorLabel . ' deleted successfully.',
    ]);
} catch (Throwable $e) {
    $conn->rollback();
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => $e->getMessage() ?: 'Failed to delete vendor.',
    ]);
}

$conn->close();
