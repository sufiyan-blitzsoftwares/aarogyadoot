<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}
require_once 'db.php';

header('Content-Type: application/json');

// Enable logging for debugging
$log_file = __DIR__ . '/delete-user-debug.log';

function log_message($message) {
    global $log_file;
    $timestamp = date('Y-m-d H:i:s');
    file_put_contents($log_file, "[$timestamp] $message\n", FILE_APPEND);
}

log_message("=== Delete User Request Started ===");

// Get the request data
$data = json_decode(file_get_contents("php://input"), true);
log_message("Request data: " . json_encode($data));

// Validate input
if (!isset($data['user_id']) || empty($data['user_id'])) {
    log_message("Error: User ID is required");
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'User ID is required']);
    $conn->close();
    exit();
}

$user_id = (int)$data['user_id'];
log_message("User ID: $user_id");

// First, check if user exists
$check_user = "SELECT user_id, firstName, lastName FROM user_master WHERE user_id = ?";
$stmt = $conn->prepare($check_user);

if (!$stmt) {
    $error = "Database error (check): " . $conn->error;
    log_message($error);
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => $error]);
    $conn->close();
    exit();
}

$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    log_message("User not found");
    http_response_code(404);
    echo json_encode(['status' => 'error', 'message' => 'User not found']);
    $stmt->close();
    $conn->close();
    exit();
}

$user = $result->fetch_assoc();
log_message("Found user: " . $user['firstName'] . " " . $user['lastName']);
$stmt->close();

// Delete related appointments first (if they exist)
log_message("Attempting to delete appointments...");
$delete_appointments = "DELETE FROM vendor_service_appointment_master WHERE user_id = ?";
$stmt = $conn->prepare($delete_appointments);

if ($stmt) {
    $stmt->bind_param("i", $user_id);
    if ($stmt->execute()) {
        $deleted_appointments = $stmt->affected_rows;
        log_message("Deleted $deleted_appointments appointments");
    } else {
        log_message("Error deleting appointments: " . $stmt->error);
    }
    $stmt->close();
} else {
    log_message("Warning: Could not prepare appointments delete query");
}

// Delete the user from user_master table
log_message("Attempting to delete user from user_master...");
$delete_user = "DELETE FROM user_master WHERE user_id = ?";
$stmt = $conn->prepare($delete_user);

if (!$stmt) {
    $error = "Database error (delete prepare): " . $conn->error;
    log_message($error);
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => $error]);
    $conn->close();
    exit();
}

$stmt->bind_param("i", $user_id);

if (!$stmt->execute()) {
    $error = "Delete failed: " . $stmt->error;
    log_message($error);
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => $error]);
    $stmt->close();
    $conn->close();
    exit();
}

$affected_rows = $stmt->affected_rows;
log_message("Delete executed. Affected rows: $affected_rows");
$stmt->close();

// If execution succeeded, return success (even if affected_rows is 0 in some DB systems)
log_message("✓ User deleted successfully!");
http_response_code(200);
echo json_encode([
    'status' => 'success',
    'message' => 'User account deleted successfully'
]);

log_message("=== Delete User Request Ended ===");
$conn->close();
?>
