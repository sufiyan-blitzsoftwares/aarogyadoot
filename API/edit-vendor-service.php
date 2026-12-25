<?php

// CORS headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

// Preflight request handle
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

header("Content-Type: application/json");

require_once 'db.php';

$data = json_decode(file_get_contents("php://input"), true);

$vendorServiceId = $data['vendor_service_id'];
$vendorType = $data['vendorType'];
$vendorServiceName = $data['vendorServiceName'];
$vendorId = $data['vendor_id'];
$mobileNumber = preg_replace('/[^0-9]/', '', $data['mobileNumber']);
$addressLine1 = $data['addressLine1'];
$addressLine2 = $data['addressLine2'];
$taluka = $data['taluka'];
$district = $data['district'];
$pinCode = $data['pinCode'];
$city = $data['city'];
$state = $data['state'];
$discount = $data['discount'];  // Capture discount field


if (!preg_match('/^[0-9]{10}$/', $mobileNumber)) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid mobile number format.']);
    exit;
}

// Update existing vendor service in vendor_service_master table
$sql_vendor_service_update = "UPDATE vendor_service_master SET 
                                vendorType = ?, vendorServiceName = ?, vendor_id = ?, mobileNumber = ?, 
                                addressLine1 = ?, addressLine2 = ?, taluka = ?, district = ?, pinCode = ?, 
                                city = ?, state = ?, updated_at = NOW() 
                              WHERE vendor_service_id = ?";

$stmt = $conn->prepare($sql_vendor_service_update);
$stmt->bind_param(
    "sssssssssssi",
    $vendorType,
    $vendorServiceName,
    $vendorId,
    $mobileNumber,
    $addressLine1,
    $addressLine2,
    $taluka,
    $district,
    $pinCode,
    $city,
    $state,
    $vendorServiceId
);

if ($stmt->execute()) {
    echo json_encode([
        'status' => 'success',
        'message' => 'Vendor service updated successfully.'
    ]);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Error updating vendor service.']);
}

$stmt->close();
$conn->close();
