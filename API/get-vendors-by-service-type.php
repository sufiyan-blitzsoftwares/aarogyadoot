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

$vendorType = $data['vendorType'] ?? '';
if ($vendorType) {
    $sql = "SELECT * FROM vendor_master WHERE vendorType = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("s", $vendorType);
    $stmt->execute();
    $result = $stmt->get_result();

    $vendors = $result->fetch_all(MYSQLI_ASSOC);
    if ($vendors) {
        echo json_encode([
            'status' => 'success',
            'vendors' => $vendors
        ]);
    } else {
        echo json_encode([
            'status' => 'error',
            'message' => 'No vendors found'
        ]);
    }
} else {
    echo json_encode([
        'status' => 'error',
        'message' => 'Invalid vendor type'
    ]);
}
