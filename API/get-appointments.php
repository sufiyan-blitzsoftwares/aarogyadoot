<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}
require 'db.php';
$data = json_decode(file_get_contents("php://input"), true);

$statusOperator = '!=';

// Set the status operator based on 'closed' key
if (isset($data['closed'])) {
    $statusOperator = '=';
}

$sql = "SELECT
        vms.*,
        vms.added_at AS appointment_added_at,
        vms.updated_at AS appointment_updated_at,
        v.*,
        um.user_id,
        um.firstName,
        um.lastName,
        um.mobileNumber
        FROM vendor_service_appointment_master vms 
        INNER JOIN vendor_master v ON v.vendor_id = vms.vendor_id 
        INNER JOIN user_master um ON um.user_id = vms.user_id 
        WHERE vms.status $statusOperator 'Close'";

// Prepare the dynamic query
$params = [];
$types = "";

// Check if 'vendor_id' is set
if (isset($data['vendor_id'])) {
    $sql .= " AND vms.vendor_id = ?";
    $params[] = $data['vendor_id'];
    $types .= "i";  // Integer type
}

// Check if 'user_id' is set
if (isset($data['user_id']) && $data['user_id'] != 'all') {
    $sql .= " AND vms.user_id = ?";
    $params[] = $data['user_id'];
    $types .= "i";  // Integer type
}

// Add order by clause
$sql .= " ORDER BY vms.vendor_service_appointment_id DESC";

// Prepare and execute the query
$stmt = $conn->prepare($sql);

// Bind parameters dynamically
if (count($params) > 0) {
    $stmt->bind_param($types, ...$params);
}

$stmt->execute();
$result = $stmt->get_result();

// Fetch results
$appointments = [];
while ($row = $result->fetch_assoc()) {
    $appointments[] = $row;
}

// Return JSON response
echo json_encode(['appointments' => $appointments]);
