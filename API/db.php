<?php

$configFile = __DIR__ . '/db.config.php';
$config = [];

if (is_readable($configFile)) {
    $loaded = require $configFile;
    if (is_array($loaded)) {
        $config = $loaded;
    }
}

$host = trim((string) ($config['host'] ?? getenv('DB_HOST') ?: '127.0.0.1'));
$user = trim((string) ($config['user'] ?? getenv('DB_USER') ?: 'root'));
$pass = (string) ($config['pass'] ?? getenv('DB_PASS') ?: '');
$name = trim((string) ($config['name'] ?? getenv('DB_NAME') ?: ''));
$port = (int) ($config['port'] ?? getenv('DB_PORT') ?: 3306);
$socket = $config['socket'] ?? getenv('DB_SOCKET') ?: null;
$socket = $socket !== null ? trim((string) $socket) : null;

if ($name === '') {
    http_response_code(500);
    die('Database configuration error: set API/db.config.php with host, user, pass, name, and port.');
}

mysqli_report(MYSQLI_REPORT_ERROR | MYSQLI_REPORT_STRICT);

try {
    $conn = new mysqli($host, $user, $pass, $name, $port, $socket ?: null);
    $conn->set_charset('utf8mb4');
} catch (mysqli_sql_exception $e) {
    http_response_code(500);
    die('Database connection failed: ' . $e->getMessage());
}
