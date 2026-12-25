<?php
$allowedOrigins = [
    'https://aarogyadoot.com',
    'http://localhost',
    'http://localhost:3000'
];

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';

if (in_array($origin, $allowedOrigins)) {
    header("Access-Control-Allow-Origin: $origin");
}
header("Access-Control-Allow-Origin: $origin");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

$action = $_GET['action'] ?? '';

$dbFile = 'db.php';
$lockedFile = 'db.locked';

if ($action === 'lock') {
    if (file_exists($dbFile)) {
        if (rename($dbFile, $lockedFile)) {
            echo json_encode(['status' => 'success', 'message' => 'System locked']);
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Failed to lock System']);
        }
    } else {
        echo json_encode(['status' => 'error', 'message' => 'System already locked']);
    }
} elseif ($action === 'unlock') {
    if (file_exists($lockedFile)) {
        if (rename($lockedFile, $dbFile)) {
            echo json_encode(['status' => 'success', 'message' => 'System unlocked']);
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Failed to unlock System']);
        }
    } else {
        echo json_encode(['status' => 'error', 'message' => 'System is not locked']);
    }
} elseif ($action === 'status') {
    if (file_exists($lockedFile)) {
        echo json_encode(['status' => 'locked']);
    } elseif (file_exists($dbFile)) {
        echo json_encode(['status' => 'unlocked']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'System file missing']);
    }
} else {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Invalid action']);
}
