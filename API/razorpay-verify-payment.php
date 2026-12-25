<?php
// API/razorpay-verify-payment.php
// ============================================
// VERIFY RAZORPAY PAYMENT SIGNATURE
// ============================================

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");
date_default_timezone_set('Asia/Kolkata');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'razorpay-config.php';
require_once 'db.php';

$input = json_decode(file_get_contents("php://input"), true);

function ensureColumnExists(mysqli $conn, string $table, string $column, string $definition, ?string $after = null): void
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

    if ((int)($row['c'] ?? 0) > 0) {
        return;
    }

    $alterSql = "ALTER TABLE `$table` ADD COLUMN `$column` $definition";
    if ($after) {
        $alterSql .= " AFTER `$after`";
    }
    $conn->query($alterSql);
}

if (
    RAZORPAY_KEY_ID === 'rzp_test_replace_with_your_key_id' ||
    RAZORPAY_SECRET === 'replace_with_your_razorpay_secret'
) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Razorpay keys are not configured. Update API/razorpay-config.php first.'
    ]);
    exit;
}

// Get payment details from frontend
$razorpayOrderId = $input['razorpay_order_id'] ?? '';
$razorpayPaymentId = $input['razorpay_payment_id'] ?? '';
$razorpaySignature = $input['razorpay_signature'] ?? '';

// Verify Razorpay signature (CRITICAL SECURITY CHECK)
$signaturePayload = "{$razorpayOrderId}|{$razorpayPaymentId}";
$expectedSignature = hash_hmac('sha256', $signaturePayload, RAZORPAY_SECRET);

if (!hash_equals($expectedSignature, $razorpaySignature)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Invalid payment signature - Payment verification FAILED'
    ]);
    exit;
}

// ✅ Signature verified! Payment is legitimate
$userRole = strtolower($input['userRole'] ?? '');
$amount = RAZORPAY_AMOUNTS[$userRole] ?? 0;
$paymentDate = date('Y-m-d H:i:s');
$userId = isset($input['userId']) && $input['userId'] !== '' ? (int) $input['userId'] : 0;
$loginId = isset($input['loginId']) && $input['loginId'] !== '' ? (int) $input['loginId'] : 0;

try {
    if (!$userId && !$loginId) {
        echo json_encode([
            'success' => true,
            'message' => 'Payment verified successfully',
            'paymentId' => $razorpayPaymentId,
            'orderId' => $razorpayOrderId,
            'amount' => $amount,
            'amountDisplay' => number_format($amount / 100, 2),
            'paymentDate' => $paymentDate
        ]);
        exit;
    }

    $paymentTable = 'user_master';
    $paymentIdColumn = 'user_id';

    if ($userRole === 'vendor') {
        $paymentTable = 'vendor_master';
        $paymentIdColumn = 'vendor_id';
    } elseif ($userRole === 'member') {
        $paymentTable = 'member_master';
        $paymentIdColumn = 'member_id';
    }

    ensureColumnExists($conn, $paymentTable, 'paymentStatus', 'VARCHAR(30) NULL', null);
    ensureColumnExists($conn, $paymentTable, 'razorpay_order_id', 'VARCHAR(100) NULL', 'paymentStatus');
    ensureColumnExists($conn, $paymentTable, 'razorpay_payment_id', 'VARCHAR(100) NULL', 'razorpay_order_id');
    ensureColumnExists($conn, $paymentTable, 'razorpay_signature', 'VARCHAR(255) NULL', 'razorpay_payment_id');
    ensureColumnExists($conn, $paymentTable, 'razorpay_amount', 'INT NULL', 'razorpay_signature');
    ensureColumnExists($conn, $paymentTable, 'razorpay_payment_date', 'DATETIME NULL', 'razorpay_amount');

    $whereColumn = $userId ? 'user_id' : 'login_id';
    $whereValue = $userId ?: $loginId;
    if ($userId && $paymentTable !== 'user_master') {
        $whereColumn = $paymentIdColumn;
    }

    $stmt = $conn->prepare(
        "UPDATE {$paymentTable}
         SET razorpay_order_id = ?,
             razorpay_payment_id = ?,
             razorpay_signature = ?,
             razorpay_amount = ?,
             razorpay_payment_date = ?,
             paymentStatus = 'Paid'
         WHERE {$whereColumn} = ?"
    );
    
    if (!$stmt) {
        throw new Exception("Prepare failed: " . $conn->error);
    }
    
    $stmt->bind_param('sssssi', 
        $razorpayOrderId, 
        $razorpayPaymentId, 
        $razorpaySignature, 
        $amount, 
        $paymentDate, 
        $whereValue
    );
    
    if (!$stmt->execute()) {
        throw new Exception("Execute failed: " . $stmt->error);
    }

    if ($stmt->affected_rows < 1) {
        throw new Exception("No user record found for payment update.");
    }
    
    $stmt->close();

    // Success response
    echo json_encode([
        'success' => true,
        'message' => 'Payment verified and saved successfully',
        'paymentId' => $razorpayPaymentId,
        'amount' => $amount,
        'amountDisplay' => number_format($amount / 100, 2),
        'paymentDate' => $paymentDate
    ]);

} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Database error: ' . $e->getMessage()
    ]);
}
?>
