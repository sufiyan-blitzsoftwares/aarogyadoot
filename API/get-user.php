<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}
require_once 'db.php';
if (isset($_GET['user_id'])) {
    $user_id = $_GET['user_id'];
    $limit = -1;

    $sql = "SELECT * FROM user_master WHERE user_id = ? ORDER BY added_at DESC LIMIT ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ii", $user_id, $limit);
    $stmt->execute();
    $result = $stmt->get_result();

    $users = [];
    while ($row = $result->fetch_assoc()) {
        $users = $row;
    }

    $response = $users;

    echo json_encode($response);

    $stmt->close();
    $conn->close();
}
