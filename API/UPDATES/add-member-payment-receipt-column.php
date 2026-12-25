<?php
/**
 * One-time DB update: member_master.payment_receipt (member payment screenshot path).
 *
 * Usage: open in browser once, then delete this file.
 */
header('Content-Type: text/plain; charset=utf-8');

require_once __DIR__ . '/../db.php';

function columnExists(mysqli $conn, string $table, string $column): bool {
    $sql = "SELECT COUNT(*) AS c FROM information_schema.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ? AND COLUMN_NAME = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param('ss', $table, $column);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    return ((int)($row['c'] ?? 0)) > 0;
}

$table = 'member_master';
if (!columnExists($conn, $table, 'payment_receipt')) {
    $ok = $conn->query(
        "ALTER TABLE member_master ADD COLUMN payment_receipt VARCHAR(512) NULL DEFAULT NULL AFTER status"
    );
    echo $ok ? "OK: Added member_master.payment_receipt\n" : "FAIL: " . $conn->error . "\n";
} else {
    echo "OK: member_master.payment_receipt already exists\n";
}
