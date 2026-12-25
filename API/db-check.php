<?php
/**
 * Quick DB test on Hostinger — open in browser:
 *   https://test.aarogyadoot.com/API/db-check.php
 * Delete this file after everything works (optional).
 */
header('Content-Type: text/plain; charset=utf-8');

$dir = __DIR__;
$configFile = $dir . '/db.config.php';

echo "API folder: {$dir}\n\n";

if (!is_readable($configFile)) {
    echo "PROBLEM: db.config.php not found or not readable here.\n";
    echo "Upload db.config.php in the SAME folder as db.php (folder: /API/ not /API/admin/).\n";
    exit(1);
}

$dbConfig = require $configFile;

if (!is_array($dbConfig)) {
    echo "PROBLEM: db.config.php must contain only: <?php return [ 'host'=>..., 'user'=>..., ... ];\n";
    echo "Copy from db.config.example.php — do not paste old db.php code here.\n";
    exit(1);
}

$host = trim((string) ($dbConfig['host'] ?? 'localhost'));
$user = trim((string) ($dbConfig['user'] ?? ''));
$pass = (string) ($dbConfig['pass'] ?? '');
$name = trim((string) ($dbConfig['name'] ?? ''));
$port = (int) trim((string) ($dbConfig['port'] ?? 3306));
$socketRaw = $dbConfig['socket'] ?? null;
$socket = $socketRaw === null ? null : trim((string)$socketRaw);

echo "Using host={$host} port={$port} user={$user} database={$name}" . ($socket ? " socket={$socket}" : "") . "\n\n";

if ($user === '' || $name === '') {
    echo "PROBLEM: user or database name is empty in db.config.php.\n";
    exit(1);
}

mysqli_report(MYSQLI_REPORT_OFF);
$m = @new mysqli($host, $user, $pass, $name, $port, $socket ?: null);

if ($m->connect_error) {
    echo "PROBLEM: MySQL connection failed:\n" . $m->connect_error . "\n\n";
    echo "Try in db.config.php: host 127.0.0.1 instead of localhost (some servers need this).\n";
    exit(1);
}

echo "OK: MySQL connection works.\n";
$m->close();
exit(0);
