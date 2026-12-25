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

$vendorType = trim((string) ($data['vendorType'] ?? ''));
$vendorServiceName = trim((string) ($data['vendorServiceName'] ?? ''));
$vendorId = isset($data['vendor_id']) ? (int) $data['vendor_id'] : 0;
$mobileNumber = preg_replace('/[^0-9]/', '', (string) ($data['mobileNumber'] ?? ''));
$addressLine1 = trim((string) ($data['addressLine1'] ?? ''));
$addressLine2 = trim((string) ($data['addressLine2'] ?? ''));
$taluka = trim((string) ($data['taluka'] ?? ''));
$district = trim((string) ($data['district'] ?? ''));
$pinCode = trim((string) ($data['pinCode'] ?? ''));
$city = trim((string) ($data['city'] ?? ''));
$state = trim((string) ($data['state'] ?? ''));

if (!preg_match('/^[0-9]{10}$/', $mobileNumber)) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid mobile number format.']);
    exit;
}

// Insert new vendor service into vendor_service_master table
$sql_vendor_service_insert = "INSERT INTO vendor_service_master (
                                vendorType, vendorServiceName, vendor_id, mobileNumber, addressLine1, 
                                addressLine2, taluka, district, pinCode, city, state, added_at
                              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())";

$stmt = $conn->prepare($sql_vendor_service_insert);
$stmt->bind_param(
    "sssssssssss",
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
    $state
);

if ($stmt->execute()) {
    echo json_encode([
        'status' => 'success',
        'message' => 'Vendor service added successfully.'
    ]);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Error registering vendor service.']);
}

$stmt->close();
$conn->close();
