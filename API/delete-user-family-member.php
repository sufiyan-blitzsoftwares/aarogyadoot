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

$data = json_decode(file_get_contents("php://input"), true) ?: [];
$family_member_id = isset($data['family_member_id']) ? (int) $data['family_member_id'] : 0;
$user_id = isset($data['user_id']) ? (int) $data['user_id'] : 0;

if ($family_member_id <= 0 || $user_id <= 0) {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => 'family_member_id and user_id are required.',
    ]);
    $conn->close();
    exit();
}

$stmt = $conn->prepare("DELETE FROM user_family_members WHERE family_member_id = ? AND user_id = ?");
$stmt->bind_param("ii", $family_member_id, $user_id);

try {
    $stmt->execute();

    echo json_encode([
        'status' => 'success',
        'message' => 'Family member deleted successfully.',
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => $e->getMessage() ?: 'Failed to delete family member.',
    ]);
}

$stmt->close();
$conn->close();
