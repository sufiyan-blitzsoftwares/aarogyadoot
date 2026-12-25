<?php
/**
 * One-time DB update script.
 *
 * Adds patient booking columns to vendor_service_appointment_master:
 * - patient_name (varchar)
 * - relation (varchar)
 * - aarogyadootUserId (varchar)
 *
 * Usage (local):
 *   http://localhost:8001/UPDATES/add-appointment-patient-columns.php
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

$table = 'vendor_service_appointment_master';
$changes = [];

if (!columnExists($conn, $table, 'patient_name')) {
    $conn->query("ALTER TABLE vendor_service_appointment_master ADD COLUMN patient_name VARCHAR(150) NULL AFTER user_id");
    $changes[] = "Added vendor_service_appointment_master.patient_name";
} else {
    $changes[] = "vendor_service_appointment_master.patient_name already exists";
}

if (!columnExists($conn, $table, 'relation')) {
    $conn->query("ALTER TABLE vendor_service_appointment_master ADD COLUMN relation VARCHAR(50) NULL AFTER patient_name");
    $changes[] = "Added vendor_service_appointment_master.relation";
} else {
    $changes[] = "vendor_service_appointment_master.relation already exists";
}

if (!columnExists($conn, $table, 'aarogyadootUserId')) {
    $conn->query("ALTER TABLE vendor_service_appointment_master ADD COLUMN aarogyadootUserId VARCHAR(50) NULL AFTER relation");
    $changes[] = "Added vendor_service_appointment_master.aarogyadootUserId";
} else {
    $changes[] = "vendor_service_appointment_master.aarogyadootUserId already exists";
}

// Backfill existing rows from user_master for consistency.
$backfillSql = "UPDATE vendor_service_appointment_master a
                INNER JOIN user_master u ON u.user_id = a.user_id
                SET a.aarogyadootUserId = COALESCE(NULLIF(TRIM(a.aarogyadootUserId), ''), u.aarogyadootUserId),
                    a.patient_name = COALESCE(NULLIF(TRIM(a.patient_name), ''), TRIM(CONCAT(COALESCE(u.firstName, ''), ' ', COALESCE(u.lastName, '')))),
                    a.relation = COALESCE(NULLIF(TRIM(a.relation), ''), 'Self')";
$conn->query($backfillSql);
$changes[] = "Backfilled patient_name, relation, and aarogyadootUserId for existing appointments";

echo "OK\n";
echo implode("\n", $changes) . "\n";

$conn->close();

