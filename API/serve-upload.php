<?php

$rawPath = isset($_GET['path']) ? trim((string) $_GET['path']) : '';

if ($rawPath === '') {
    http_response_code(400);
    header('Content-Type: application/json');
    echo json_encode([
        'status' => 'error',
        'message' => 'Missing file path.',
    ]);
    exit;
}

$normalizedPath = str_replace('\\', '/', $rawPath);

if (preg_match('#^https?://#i', $normalizedPath)) {
    $parsed = parse_url($normalizedPath, PHP_URL_PATH);
    $normalizedPath = is_string($parsed) ? $parsed : '';
}

$normalizedPath = ltrim($normalizedPath, '/');

$uploadsPos = stripos($normalizedPath, 'uploads/');
if ($uploadsPos === false) {
    http_response_code(400);
    header('Content-Type: application/json');
    echo json_encode([
        'status' => 'error',
        'message' => 'Invalid upload path.',
    ]);
    exit;
}

$relativeUploadPath = substr($normalizedPath, $uploadsPos);
$relativeUploadPath = preg_replace('#/+#', '/', $relativeUploadPath);

if ($relativeUploadPath === false || strpos($relativeUploadPath, '..') !== false) {
    http_response_code(400);
    header('Content-Type: application/json');
    echo json_encode([
        'status' => 'error',
        'message' => 'Unsafe upload path.',
    ]);
    exit;
}

$absolutePath = __DIR__ . '/' . $relativeUploadPath;

if (!is_file($absolutePath) || !is_readable($absolutePath)) {
    http_response_code(404);
    header('Content-Type: application/json');
    echo json_encode([
        'status' => 'error',
        'message' => 'File not found.',
        'path' => $relativeUploadPath,
    ]);
    exit;
}

$mimeType = mime_content_type($absolutePath);
if (!$mimeType) {
    $mimeType = 'application/octet-stream';
}

header('Access-Control-Allow-Origin: *');
header('Cache-Control: public, max-age=604800');
header('Content-Type: ' . $mimeType);
header('Content-Length: ' . filesize($absolutePath));
header('Content-Disposition: inline; filename="' . basename($absolutePath) . '"');
readfile($absolutePath);
exit;
