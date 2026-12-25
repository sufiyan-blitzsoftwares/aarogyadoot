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

function family_table_exists(mysqli $conn): bool
{
    $stmt = $conn->prepare("SHOW TABLES LIKE 'user_family_members'");
    $stmt->execute();
    $result = $stmt->get_result();
    $exists = $result->num_rows > 0;
    $stmt->close();
    return $exists;
}

function ensure_family_table(mysqli $conn): void
{
    if (family_table_exists($conn)) {
        return;
    }

    $sql = "CREATE TABLE IF NOT EXISTS user_family_members (
                family_member_id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                name VARCHAR(150) NOT NULL,
                relation VARCHAR(50) NOT NULL,
                age VARCHAR(10) NULL,
                profile_pic LONGTEXT NULL,
                added_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                INDEX idx_user_id (user_id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4";

    if (!$conn->query($sql)) {
        http_response_code(500);
        echo json_encode([
            'status' => 'error',
            'message' => 'Failed to create family members table.',
        ]);
        $conn->close();
        exit();
    }
}

$user_id = isset($_GET['user_id']) && is_numeric($_GET['user_id']) ? (int) $_GET['user_id'] : 0;

if ($user_id <= 0) {
    http_response_code(400);
    echo json_encode([
        'status' => 'error',
        'message' => 'User ID is required.',
    ]);
    $conn->close();
    exit();
}

ensure_family_table($conn);

$stmt = $conn->prepare(
    "SELECT family_member_id, user_id, name, relation, age, profile_pic, added_at, updated_at
     FROM user_family_members
     WHERE user_id = ?
     ORDER BY family_member_id DESC"
);
$stmt->bind_param("i", $user_id);
$stmt->execute();
$result = $stmt->get_result();

$familyMembers = [];
while ($row = $result->fetch_assoc()) {
    $familyMembers[] = $row;
}

$stmt->close();
$conn->close();

echo json_encode([
    'status' => 'success',
    'familyMembers' => $familyMembers,
]);
