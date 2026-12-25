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

function ensure_family_table(mysqli $conn): void
{
    $existsStmt = $conn->prepare("SHOW TABLES LIKE 'user_family_members'");
    if ($existsStmt) {
        $existsStmt->execute();
        $existsResult = $existsStmt->get_result();
        $tableExists = $existsResult && $existsResult->num_rows > 0;
        $existsStmt->close();

        if ($tableExists) {
            return;
        }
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
        throw new Exception('Failed to create family members table.');
    }
}

function save_family_profile_photo(): string
{
    if (!isset($_FILES['profilePic']) || $_FILES['profilePic']['error'] === UPLOAD_ERR_NO_FILE) {
        return '';
    }

    if ($_FILES['profilePic']['error'] !== UPLOAD_ERR_OK) {
        throw new Exception('Failed to upload family member photo.');
    }

    $file = $_FILES['profilePic'];
    $maxSizeBytes = 2 * 1024 * 1024;
    $allowedTypes = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/gif' => 'gif',
        'image/webp' => 'webp',
    ];

    if ($file['size'] > $maxSizeBytes) {
        throw new Exception('Family member photo must be 2 MB or smaller.');
    }

    $mimeType = mime_content_type($file['tmp_name']);
    if (!isset($allowedTypes[$mimeType])) {
        throw new Exception('Family member photo must be JPG, PNG, GIF, or WEBP.');
    }

    $uploadDirRelative = 'uploads/family-members/';
    $uploadDirAbsolute = __DIR__ . DIRECTORY_SEPARATOR . $uploadDirRelative;

    if (!is_dir($uploadDirAbsolute) && !mkdir($uploadDirAbsolute, 0777, true) && !is_dir($uploadDirAbsolute)) {
        throw new Exception('Unable to create family member upload directory.');
    }

    $extension = $allowedTypes[$mimeType];
    $fileName = uniqid('family_', true) . '.' . $extension;
    $targetFileAbsolute = $uploadDirAbsolute . $fileName;
    $targetFileRelative = $uploadDirRelative . $fileName;

    if (!move_uploaded_file($file['tmp_name'], $targetFileAbsolute)) {
        throw new Exception('Failed to save family member photo.');
    }

    return $targetFileRelative;
}

function resolve_user_master_column(mysqli $conn, string $relation): ?string
{
    static $availableColumns = null;

    if ($availableColumns === null) {
        $availableColumns = [];
        $columnsResult = $conn->query("SHOW COLUMNS FROM user_master");
        if ($columnsResult) {
            while ($column = $columnsResult->fetch_assoc()) {
                $availableColumns[strtolower((string) $column['Field'])] = (string) $column['Field'];
            }
        }
    }

    $relationKey = strtolower(trim($relation));
    $candidates = [
        'father' => ['fatherName'],
        'mother' => ['motherName'],
        'wife' => ['wifeName', 'spouseName'],
        'spouse' => ['wifeName', 'spouseName'],
        'husband' => ['wifeName', 'spouseName'],
        'son' => ['sonName', 'childDetails'],
        'daughter' => ['daughterName', 'childDetails'],
        'brother' => ['brotherName', 'brotherDetails'],
        'sister' => ['sisterName', 'sisterDetails'],
        'grandfather' => ['grandFatherName'],
        'grandmother' => ['grandMotherName'],
    ];

    if (!isset($candidates[$relationKey])) {
        return null;
    }

    foreach ($candidates[$relationKey] as $candidate) {
        $lookupKey = strtolower($candidate);
        if (isset($availableColumns[$lookupKey])) {
            return $availableColumns[$lookupKey];
        }
    }

    return null;
}

$data = get_request_data();
$user_id = isset($data['user_id']) ? (int) $data['user_id'] : 0;
$name = trim((string) ($data['name'] ?? ''));
$relation = trim((string) ($data['relation'] ?? ''));
$age = trim((string) ($data['age'] ?? ''));
$profilePic = trim((string) ($data['profilePic'] ?? ''));

if ($user_id <= 0) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'User ID is required.']);
    $conn->close();
    exit();
}

if ($name === '' || $relation === '' || $age === '') {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Name, relation, and age are required.']);
    $conn->close();
    exit();
}

try {
    ensure_family_table($conn);
    $uploadedProfilePic = save_family_profile_photo();
    if ($uploadedProfilePic !== '') {
        $profilePic = $uploadedProfilePic;
    }

    $stmt = $conn->prepare(
        "INSERT INTO user_family_members (user_id, name, relation, age, profile_pic)
         VALUES (?, ?, ?, ?, ?)"
    );
    $stmt->bind_param("issss", $user_id, $name, $relation, $age, $profilePic);
    $stmt->execute();
    $family_member_id = $stmt->insert_id;
    $stmt->close();

    $columnName = resolve_user_master_column($conn, $relation);
    if ($columnName !== null) {
        $updateMaster = $conn->prepare("UPDATE user_master SET $columnName = ? WHERE user_id = ?");
        if ($updateMaster) {
            $updateMaster->bind_param("si", $name, $user_id);
            $updateMaster->execute();
            $updateMaster->close();
        }
    }

    echo json_encode([
        'status' => 'success',
        'message' => 'Family member added and synced successfully.',
        'family_member_id' => $family_member_id,
        'profile_pic' => $profilePic,
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => $e->getMessage() ?: 'Failed to save family member.',
    ]);
}

$conn->close();
