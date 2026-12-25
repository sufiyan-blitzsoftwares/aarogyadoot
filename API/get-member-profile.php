<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'db.php';

$login_id = isset($_GET['login_id']) && is_numeric($_GET['login_id']) ? (int) $_GET['login_id'] : 0;

if ($login_id <= 0) {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => 'login_id is required',
    ]);
    $conn->close();
    exit();
}

$stmt = $conn->prepare("SELECT * FROM member_master WHERE login_id = ?");
if (!$stmt) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Failed to prepare member profile query',
    ]);
    $conn->close();
    exit();
}

$stmt->bind_param("i", $login_id);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows === 0) {
    http_response_code(404);
    echo json_encode([
        'status' => 'error',
        'message' => 'Member not found',
    ]);
    $stmt->close();
    $conn->close();
    exit();
}

$member = $result->fetch_assoc();
$stmt->close();

$isActive = strtolower(trim((string) ($member['status'] ?? ''))) === 'active';
$member['aarogyadootIdNumber'] = $isActive ? trim((string) ($member['aarogyadootIdNumber'] ?? '')) : '';

echo json_encode([
    'status' => 'success',
    'member' => $member,
]);

$conn->close();
