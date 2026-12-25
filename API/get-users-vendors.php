<?php
require_once 'db.php';

header('Content-Type: application/json');
$typeFilter = isset($_GET['type']) && $_GET['type'] ? $_GET['type'] : null;

try {
    $response = [
        'users' => [],
        'vendors' => []
    ];

    $userQuery = "SELECT u.user_id, CONCAT(u.firstName, ' ', u.lastName) AS name FROM user_master u INNER JOIN vendor_service_appointment_master vsm ON vsm.user_id = u.user_id INNER JOIN vendor_master v ON v.vendor_id = vsm.vendor_id WHERE vsm.status != 'Close' AND v.vendorType = '$typeFilter' GROUP BY u.user_id";
    $userResult = $conn->query($userQuery);
    while ($row = $userResult->fetch_assoc()) {
        $response['users'][] = ['id' => $row['user_id'], 'name' => $row['name']];
    }

    $vendorQuery = "SELECT vendor_id, vendorName FROM vendor_master WHERE vendorType = '$typeFilter'";
    $vendorResult = $conn->query($vendorQuery);
    while ($row = $vendorResult->fetch_assoc()) {
        $response['vendors'][] = ['id' => $row['vendor_id'], 'name' => $row['vendorName']];
    }

    echo json_encode($response);
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
