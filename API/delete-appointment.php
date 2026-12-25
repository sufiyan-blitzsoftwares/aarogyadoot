<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once 'db.php';

$data = json_decode(file_get_contents("php://input"), true) ?: [];
$vendor_service_appointment_id = isset($data['vendor_service_appointment_id'])
    ? (int) $data['vendor_service_appointment_id']
    : (int) ($data['appointmentId'] ?? 0);

if ($vendor_service_appointment_id <= 0) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Appointment ID is required.']);
    exit;
}

$sql = "DELETE FROM vendor_service_appointment_master WHERE vendor_service_appointment_id = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $vendor_service_appointment_id,);

if ($stmt->execute()) {
    echo json_encode(['status' => 'success', 'message' => 'Appointment deleted successfully.']);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Failed to delete appointment.']);
}

$stmt->close();
$conn->close();
