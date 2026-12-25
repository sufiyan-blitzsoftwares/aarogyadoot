<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once 'db.php';

function ensureStatusColumnSupportsCompleted(mysqli $conn): void
{
    $sql = "SELECT DATA_TYPE, COLUMN_TYPE
            FROM information_schema.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE()
              AND TABLE_NAME = 'vendor_service_appointment_master'
              AND COLUMN_NAME = 'status'
            LIMIT 1";
    $result = $conn->query($sql);
    $row = $result ? $result->fetch_assoc() : null;

    if (!$row) {
        return;
    }

    $dataType = strtolower((string) ($row['DATA_TYPE'] ?? ''));
    $columnType = strtolower((string) ($row['COLUMN_TYPE'] ?? ''));

    if ($dataType === 'enum' && strpos($columnType, "'completed'") === false) {
        $alterSql = "
            ALTER TABLE vendor_service_appointment_master
            MODIFY COLUMN status VARCHAR(20) NOT NULL DEFAULT 'Pending'
        ";
        $conn->query($alterSql);
    }
}

ensureStatusColumnSupportsCompleted($conn);

$data = json_decode(file_get_contents("php://input"), true) ?: [];
$formData = isset($data['formData']) && is_array($data['formData']) ? $data['formData'] : [];

$appointment_id = isset($data['appointmentId']) ? (int) $data['appointmentId'] : 0;
$flat_status = $data['status'] ?? null;
$flat_date = $data['date'] ?? null;
$flat_time = $data['time'] ?? null;
$cancellation_reason = trim((string) ($data['cancellationReason'] ?? ''));
$reschedule_reason = trim((string) ($data['rescheduleReason'] ?? ''));

if ($appointment_id <= 0) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Appointment ID is required.']);
    exit;
}

$existing_stmt = $conn->prepare("SELECT details, appointment_date, status FROM vendor_service_appointment_master WHERE vendor_service_appointment_id = ?");
$existing_stmt->bind_param("i", $appointment_id);
$existing_stmt->execute();
$existing_result = $existing_stmt->get_result();
$existing = $existing_result->fetch_assoc();
$existing_stmt->close();

if (!$existing) {
    http_response_code(404);
    echo json_encode(['status' => 'error', 'message' => 'Appointment not found.']);
    exit;
}

$details = trim((string) ($formData['appointmentDetails'] ?? $data['details'] ?? $existing['details']));
$appointment_date_input = trim((string) ($formData['appointmentDate'] ?? $flat_date ?? $existing['appointment_date']));
$appointment_status = trim((string) ($formData['appointmentStatus'] ?? $flat_status ?? $existing['status']));
$appointment_time = trim((string) ($formData['appointmentTime'] ?? $flat_time ?? ''));

$allowed_statuses = ['Pending', 'Confirmed', 'Completed', 'Cancelled', 'Close'];
if (!in_array($appointment_status, $allowed_statuses, true)) {
    $appointment_status = $existing['status'];
}

if ($appointment_status === 'Completed' && $existing['status'] !== 'Confirmed') {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Only confirmed appointments can be marked as completed.']);
    exit;
}

if ($appointment_status === 'Cancelled' && $cancellation_reason === '') {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Cancellation reason is required.']);
    exit;
}

try {
    $appointment_date = (new DateTime($appointment_date_input))->format('Y-m-d');
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Invalid appointment date format.']);
    exit;
}

if ($appointment_time !== '') {
    try {
        $appointment_date_time = new DateTime($appointment_date . ' ' . $appointment_time);
        $now = new DateTime();

        if ($appointment_date_time <= $now) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Reschedule date and time must be in the future.']);
            exit;
        }
    } catch (Exception $e) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Invalid appointment time format.']);
        exit;
    }
}

if ($appointment_time !== '') {
    if (preg_match('/\|\s*Time:\s*[^|]+/', $details)) {
        $details = preg_replace('/\|\s*Time:\s*[^|]+/', " | Time: {$appointment_time}", $details);
    } else {
        $details = trim($details) === '' ? "Time: {$appointment_time}" : "{$details} | Time: {$appointment_time}";
    }
}

if ($appointment_status === 'Cancelled') {
    $details = trim($details) === ''
        ? "Cancelled Reason: {$cancellation_reason}"
        : "{$details} | Cancelled Reason: {$cancellation_reason}";
}

if ($reschedule_reason !== '') {
    $details = trim($details) === ''
        ? "Reschedule Reason: {$reschedule_reason}"
        : "{$details} | Reschedule Reason: {$reschedule_reason}";
}

$sql = "UPDATE vendor_service_appointment_master
        SET details = ?, appointment_date = ?, status = ?, updated_at = NOW()
        WHERE vendor_service_appointment_id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("sssi", $details, $appointment_date, $appointment_status, $appointment_id);

try {
    $stmt->execute();
    echo json_encode(['status' => 'success', 'message' => 'Appointment updated successfully.']);
} catch (mysqli_sql_exception $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Failed to update appointment.',
        'error' => $e->getMessage(),
    ]);
}

$stmt->close();
$conn->close();
