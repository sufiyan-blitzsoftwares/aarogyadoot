<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json");

require_once __DIR__ . '/../db.php';

function columnExists(mysqli $conn, string $table, string $column): bool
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

    return (int)($row['c'] ?? 0) > 0;
}

$tables = ['user_master', 'vendor_master', 'member_master'];
$columns = [
    'paymentStatus' => "VARCHAR(30) NULL",
    'razorpay_order_id' => "VARCHAR(100) NULL AFTER paymentStatus",
    'razorpay_payment_id' => "VARCHAR(100) NULL AFTER razorpay_order_id",
    'razorpay_signature' => "VARCHAR(255) NULL AFTER razorpay_payment_id",
    'razorpay_amount' => "INT NULL AFTER razorpay_signature",
    'razorpay_payment_date' => "DATETIME NULL AFTER razorpay_amount",
];

$changes = [];

try {
    foreach ($tables as $table) {
        foreach ($columns as $column => $definition) {
            if (columnExists($conn, $table, $column)) {
                $changes[] = "$table.$column already exists";
                continue;
            }

            $conn->query("ALTER TABLE `$table` ADD COLUMN `$column` $definition");
            $changes[] = "Added $table.$column";
        }
    }

    echo json_encode([
        'status' => 'success',
        'message' => 'Razorpay payment columns are ready.',
        'changes' => $changes,
    ]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => $e->getMessage(),
        'changes' => $changes,
    ]);
}
