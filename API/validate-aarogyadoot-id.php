<?php
// // CORS Headers
// header("Access-Control-Allow-Origin: http://localhost:3000");
// header("Access-Control-Allow-Methods: POST, OPTIONS");
// header("Access-Control-Allow-Headers: Content-Type");

// // Handle preflight (OPTIONS) requests
// if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
//     http_response_code(200);
//     exit();
// }

// require_once 'db.php';
// header('Content-Type: application/json');
// ini_set('display_errors', 1);
// error_reporting(E_ALL);

// // Ensure POST data is available
// $data = json_decode(file_get_contents("php://input"), true);
// $aarogyadootIdNumber = trim($data['aarogyadootIdNumber'] ?? '');

// if (empty($aarogyadootIdNumber)) {
//     echo json_encode(['status' => 'error', 'message' => 'ID is required']);
//     exit;
// }

// $stmt = $conn->prepare("SELECT member_id FROM member_master WHERE aarogyadootIdNumber = ?");
// $stmt->bind_param("s", $aarogyadootIdNumber);
// $stmt->execute();
// $result = $stmt->get_result();

// if ($result->num_rows > 0) {
//     echo json_encode(['status' => 'valid']);
// } else {
//     echo json_encode(['status' => 'invalid']);
// }
// $conn->close();


// CORS — allow production domain + local dev (Hostinger / any origin)
header('Access-Control-Allow-Origin: *');
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

// Handle preflight (OPTIONS) requests
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'db.php';
header('Content-Type: application/json');
ini_set('display_errors', 1);
error_reporting(E_ALL);

// Get input
$data = json_decode(file_get_contents("php://input"), true);
$aarogyadootIdNumber = trim($data['aarogyadootIdNumber'] ?? '');

if (empty($aarogyadootIdNumber)) {
    echo json_encode(['status' => 'error', 'message' => 'ID is required']);
    exit;
}

// Prepare and execute
$stmt = $conn->prepare("SELECT firstName, middleName, lastName, designation FROM member_master WHERE aarogyadootIdNumber = ?");
$stmt->bind_param("s", $aarogyadootIdNumber);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $row = $result->fetch_assoc();
    $fullName = trim($row['firstName'] . ' ' . ($row['middleName'] ?? '') . ' ' . $row['lastName']);
    echo json_encode([
        'status' => 'valid',
        'name' => $fullName,
        'designation' => $row['designation'] ?? '',
    ]);
} else {
    echo json_encode(['status' => 'invalid']);
}

$conn->close();
