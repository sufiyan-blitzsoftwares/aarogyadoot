<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}
require_once 'db.php';

$limit = -1;

$sql = "SELECT user_id, firstName, lastName, mobileNumber, created_at FROM user_master WHERE 1 = 1 ORDER BY created_at DESC LIMIT ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $limit);
$stmt->execute();
$result = $stmt->get_result();

$users = [];
while ($row = $result->fetch_assoc()) {
    $users[] = $row;
}

$type = $_GET['type'];

$sql = "SELECT vendor_id, vendorFirmName as vendorName, mobileNumber FROM vendor_master WHERE vendorType = '$type' ORDER BY added_at DESC LIMIT ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $limit);
$stmt->execute();
$result = $stmt->get_result();

$vendors = [];
while ($row = $result->fetch_assoc()) {
    $vendors[] = $row;
}

$response = [
    'users' => $users,
    'vendors' => $vendors,
];

echo json_encode($response);

$stmt->close();
$conn->close();
