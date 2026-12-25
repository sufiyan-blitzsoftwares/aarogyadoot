<?php

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

header("Content-Type: application/json");

require_once 'db.php';

function send_json(array $payload, int $statusCode = 200): void
{
    http_response_code($statusCode);
    echo json_encode($payload);
    exit;
}

function ensure_column_exists(mysqli $conn, string $table, string $column, string $definition, ?string $after = null): void
{
    $stmt = $conn->prepare(
        "SELECT COUNT(*) AS c
         FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE()
           AND TABLE_NAME = ?
           AND COLUMN_NAME = ?"
    );
    $stmt->bind_param("ss", $table, $column);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();

    if ((int) ($row['c'] ?? 0) > 0) {
        return;
    }

    $sql = "ALTER TABLE `$table` ADD COLUMN `$column` $definition";
    if ($after) {
        $sql .= " AFTER `$after`";
    }
    $conn->query($sql);
}

function ensure_advertisements_table(mysqli $conn): void
{
    $conn->query(
        "CREATE TABLE IF NOT EXISTS advertisements (
            advertisement_id INT AUTO_INCREMENT PRIMARY KEY,
            section VARCHAR(40) NOT NULL DEFAULT 'advertisement',
            title VARCHAR(150) NOT NULL DEFAULT '',
            category VARCHAR(100) NOT NULL DEFAULT '',
            image_path TEXT NOT NULL,
            sort_order INT NOT NULL DEFAULT 0,
            is_active TINYINT(1) NOT NULL DEFAULT 1,
            created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4"
    );

    ensure_column_exists($conn, 'advertisements', 'section', "VARCHAR(40) NOT NULL DEFAULT 'advertisement'", 'advertisement_id');
    ensure_column_exists($conn, 'advertisements', 'category', "VARCHAR(100) NOT NULL DEFAULT ''", 'title');
}

function normalize_section(string $section): string
{
    $section = trim($section);
    return in_array($section, ['advertisement', 'our_works'], true) ? $section : 'advertisement';
}

function public_image_url(string $path): string
{
    if (preg_match('/^https?:\/\//i', $path)) {
        return $path;
    }

    $scheme = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
    $host = $_SERVER['HTTP_HOST'] ?? '';
    $base = rtrim(dirname($_SERVER['SCRIPT_NAME'] ?? '/API'), '/\\');

    return $scheme . '://' . $host . $base . '/' . ltrim($path, '/');
}

function get_request_data(): array
{
    if (!empty($_POST)) {
        return $_POST;
    }

    $raw = file_get_contents("php://input");
    $decoded = json_decode($raw, true);

    return is_array($decoded) ? $decoded : [];
}

function save_uploaded_image(string $fieldName, string $section): string
{
    if (!isset($_FILES[$fieldName]) || $_FILES[$fieldName]['error'] !== UPLOAD_ERR_OK) {
        return '';
    }

    $allowedTypes = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'image/gif' => 'gif',
    ];

    $tmpPath = $_FILES[$fieldName]['tmp_name'];
    $mimeType = mime_content_type($tmpPath);

    if (!isset($allowedTypes[$mimeType])) {
        send_json(['status' => 'error', 'message' => 'Only JPG, PNG, WEBP, and GIF images are allowed.'], 400);
    }

    $safeSection = normalize_section($section);
    $uploadDir = __DIR__ . '/uploads/advertisements/' . $safeSection . '/';
    if (!is_dir($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }

    $extension = $allowedTypes[$mimeType];
    $fileName = uniqid('ad_', true) . '.' . $extension;
    $destPath = $uploadDir . $fileName;

    if (!move_uploaded_file($tmpPath, $destPath)) {
        send_json(['status' => 'error', 'message' => 'Unable to upload image.'], 500);
    }

    return 'uploads/advertisements/' . $safeSection . '/' . $fileName;
}

ensure_advertisements_table($conn);

$action = $_GET['action'] ?? $_POST['action'] ?? 'list';
$requestData = get_request_data();
$section = normalize_section((string) ($_GET['section'] ?? $requestData['section'] ?? 'advertisement'));

try {
    if ($action === 'list') {
        $admin = isset($_GET['admin']) && $_GET['admin'] === '1';

        if ($admin) {
            $stmt = $conn->prepare("SELECT * FROM advertisements WHERE section = ? ORDER BY sort_order ASC, advertisement_id ASC");
        } else {
            $stmt = $conn->prepare("SELECT * FROM advertisements WHERE section = ? AND is_active = 1 ORDER BY sort_order ASC, advertisement_id ASC LIMIT 10");
        }

        $stmt->bind_param("s", $section);
        $stmt->execute();
        $result = $stmt->get_result();
        $ads = [];

        while ($row = $result->fetch_assoc()) {
            $row['advertisement_id'] = (int) $row['advertisement_id'];
            $row['sort_order'] = (int) $row['sort_order'];
            $row['is_active'] = (int) $row['is_active'];
            $row['image_url'] = public_image_url($row['image_path']);
            $ads[] = $row;
        }

        send_json(['status' => 'success', 'ads' => $ads]);
    }

    if ($action === 'add') {
        $stmt = $conn->prepare("SELECT COUNT(*) AS total FROM advertisements WHERE section = ? AND is_active = 1");
        $stmt->bind_param("s", $section);
        $stmt->execute();
        $activeCount = (int) $stmt->get_result()->fetch_assoc()['total'];
        $stmt->close();

        if ($activeCount >= 10) {
            send_json(['status' => 'error', 'message' => 'Maximum 10 active images are allowed in this section.'], 400);
        }

        $imagePath = save_uploaded_image('image', $section);
        if ($imagePath === '') {
            send_json(['status' => 'error', 'message' => 'Please select an image.'], 400);
        }

        $title = trim((string) ($requestData['title'] ?? 'Advertisement'));
        $category = trim((string) ($requestData['category'] ?? ''));
        $sortOrder = (int) ($requestData['sort_order'] ?? 0);

        $stmt = $conn->prepare("INSERT INTO advertisements (section, title, category, image_path, sort_order, is_active) VALUES (?, ?, ?, ?, ?, 1)");
        $stmt->bind_param("ssssi", $section, $title, $category, $imagePath, $sortOrder);
        $stmt->execute();

        send_json(['status' => 'success', 'message' => 'Image added successfully.']);
    }

    if ($action === 'update') {
        $id = (int) ($requestData['advertisement_id'] ?? 0);
        if ($id <= 0) {
            send_json(['status' => 'error', 'message' => 'Image ID is required.'], 400);
        }

        $title = trim((string) ($requestData['title'] ?? 'Advertisement'));
        $category = trim((string) ($requestData['category'] ?? ''));
        $sortOrder = (int) ($requestData['sort_order'] ?? 0);
        $isActive = (int) ($requestData['is_active'] ?? 1) === 1 ? 1 : 0;
        $imagePath = save_uploaded_image('image', $section);

        if ($isActive === 1) {
            $stmt = $conn->prepare("SELECT COUNT(*) AS total FROM advertisements WHERE section = ? AND is_active = 1 AND advertisement_id <> ?");
            $stmt->bind_param("si", $section, $id);
            $stmt->execute();
            $activeCount = (int) $stmt->get_result()->fetch_assoc()['total'];
            $stmt->close();

            if ($activeCount >= 10) {
                send_json(['status' => 'error', 'message' => 'Maximum 10 active images are allowed in this section.'], 400);
            }
        }

        if ($imagePath !== '') {
            $stmt = $conn->prepare("UPDATE advertisements SET section = ?, title = ?, category = ?, image_path = ?, sort_order = ?, is_active = ? WHERE advertisement_id = ?");
            $stmt->bind_param("ssssiii", $section, $title, $category, $imagePath, $sortOrder, $isActive, $id);
        } else {
            $stmt = $conn->prepare("UPDATE advertisements SET section = ?, title = ?, category = ?, sort_order = ?, is_active = ? WHERE advertisement_id = ?");
            $stmt->bind_param("sssiii", $section, $title, $category, $sortOrder, $isActive, $id);
        }

        $stmt->execute();
        send_json(['status' => 'success', 'message' => 'Image updated successfully.']);
    }

    if ($action === 'delete') {
        $id = (int) ($requestData['advertisement_id'] ?? 0);
        if ($id <= 0) {
            send_json(['status' => 'error', 'message' => 'Image ID is required.'], 400);
        }

        $stmt = $conn->prepare("DELETE FROM advertisements WHERE advertisement_id = ? AND section = ?");
        $stmt->bind_param("is", $id, $section);
        $stmt->execute();

        send_json(['status' => 'success', 'message' => 'Image deleted successfully.']);
    }

    send_json(['status' => 'error', 'message' => 'Invalid action.'], 400);
} catch (Throwable $e) {
    send_json(['status' => 'error', 'message' => $e->getMessage()], 500);
}
