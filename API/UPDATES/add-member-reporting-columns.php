<?php
/**
 * One-time DB update script.
 *
 * Adds reporting columns to member_master:
 * - reports_to_role (varchar)
 * - reports_to_member_id (int)
 *
 * Usage (local):
 *   http://localhost:8001/UPDATES/add-member-reporting-columns.php
 *
 * Delete this file after running successfully.
 */
header('Content-Type: text/plain; charset=utf-8');

require_once __DIR__ . '/../db.php';

function columnExists(mysqli $conn, string $table, string $column): bool {
    $sql = "SELECT COUNT(*) AS c
            FROM information_schema.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE()
              AND TABLE_NAME = ?
              AND COLUMN_NAME = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ss", $table, $column);
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $stmt->close();
    return ((int)($row['c'] ?? 0)) > 0;
}

$table = 'member_master';
$changes = [];

if (!columnExists($conn, $table, 'reports_to_role')) {
    $conn->query("ALTER TABLE member_master ADD COLUMN reports_to_role VARCHAR(50) NULL AFTER designation");
    $changes[] = "Added member_master.reports_to_role";
} else {
    $changes[] = "member_master.reports_to_role already exists";
}

if (!columnExists($conn, $table, 'reports_to_member_id')) {
    $conn->query("ALTER TABLE member_master ADD COLUMN reports_to_member_id INT NULL AFTER reports_to_role");
    $changes[] = "Added member_master.reports_to_member_id";
} else {
    $changes[] = "member_master.reports_to_member_id already exists";
}

echo "OK\n";
echo implode("\n", $changes) . "\n";

$conn->close();
