<?php
// API/razorpay-create-order.php
// ============================================
// CREATE RAZORPAY PAYMENT ORDER
// ============================================

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'razorpay-config.php';
require_once 'db.php';

$input = json_decode(file_get_contents("php://input"), true);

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

// Get input data
$userRole = strtolower(trim($input['userRole'] ?? ''));
$userEmail = filter_var($input['email'] ?? '', FILTER_VALIDATE_EMAIL);
$userPhone = preg_replace('/[^0-9]/', '', $input['mobileNumber'] ?? '');
$userName = trim(($input['firstName'] ?? '') . ' ' . ($input['lastName'] ?? ''));
$submittedMemberId = trim($input['memberId'] ?? '');
$memberId = '';
$memberName = '';

if ($userRole === 'user' && $submittedMemberId !== '' && strtoupper($submittedMemberId) !== 'NO') {
    if (preg_match('/^Member#(\d+)$/i', $submittedMemberId, $matches)) {
        $memberStmt = $conn->prepare(
            "SELECT aarogyadootIdNumber, firstName, middleName, lastName
             FROM member_master WHERE member_id = ? LIMIT 1"
        );
        $numericMemberId = (int) $matches[1];
        $memberStmt->bind_param('i', $numericMemberId);
    } else {
        $memberStmt = $conn->prepare(
            "SELECT aarogyadootIdNumber, firstName, middleName, lastName
             FROM member_master WHERE aarogyadootIdNumber = ? LIMIT 1"
        );
        $memberStmt->bind_param('s', $submittedMemberId);
    }

    $memberStmt->execute();
    $memberRow = $memberStmt->get_result()->fetch_assoc();
    $memberStmt->close();

    if ($memberRow) {
        $memberId = trim((string) ($memberRow['aarogyadootIdNumber'] ?? ''));
        $memberName = trim(implode(' ', array_filter([
            $memberRow['firstName'] ?? '',
            $memberRow['middleName'] ?? '',
            $memberRow['lastName'] ?? '',
        ])));
    }
}

// Validate inputs
if (!isset(RAZORPAY_AMOUNTS[$userRole])) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Invalid user role: ' . $userRole
    ]);
    exit;
}

if (!$userEmail) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'error' => 'Invalid email address'
    ]);
    exit;
}

$amount = $userRole === 'user'
    ? ($memberId !== '' ? 6000 : 16000)
    : RAZORPAY_AMOUNTS[$userRole];
$postFields = http_build_query([
    'amount' => $amount,
    'currency' => RAZORPAY_CURRENCY,
    'receipt' => 'ADOOT_' . time() . '_' . $userRole,
    'notes[user_role]' => $userRole,
    'notes[purpose]' => ucfirst($userRole) . ' Registration - ' . BUSINESS_NAME,
    'notes[member_id]' => $memberId,
    'notes[member_name]' => $memberName,
]);

// Create order via Razorpay API. Prefer cURL, but support hosts where PHP cURL is disabled.
$response = false;
$httpCode = 0;
$connectError = '';

if (function_exists('curl_init')) {
    $curl = curl_init();
    curl_setopt_array($curl, [
        CURLOPT_URL => RAZORPAY_API_URL . '/orders',
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_TIMEOUT => 15,
        CURLOPT_CUSTOMREQUEST => 'POST',
        CURLOPT_USERPWD => RAZORPAY_KEY_ID . ':' . RAZORPAY_SECRET,
        CURLOPT_POSTFIELDS => $postFields,
    ]);

    $response = curl_exec($curl);
    $httpCode = curl_getinfo($curl, CURLINFO_HTTP_CODE);
    $connectError = curl_error($curl);
    curl_close($curl);
} else {
    $headers = [
        'Authorization: Basic ' . base64_encode(RAZORPAY_KEY_ID . ':' . RAZORPAY_SECRET),
        'Content-Type: application/x-www-form-urlencoded',
        'Content-Length: ' . strlen($postFields),
    ];

    $context = stream_context_create([
        'http' => [
            'method' => 'POST',
            'header' => implode("\r\n", $headers),
            'content' => $postFields,
            'timeout' => 15,
            'ignore_errors' => true,
        ],
    ]);

    $response = @file_get_contents(RAZORPAY_API_URL . '/orders', false, $context);
    $responseHeaders = function_exists('http_get_last_response_headers')
        ? http_get_last_response_headers()
        : ($http_response_header ?? []);
    if (isset($responseHeaders[0]) && preg_match('/\s(\d{3})\s/', $responseHeaders[0], $matches)) {
        $httpCode = (int) $matches[1];
    }
    if ($response === false) {
        $lastError = error_get_last();
        $connectError = $lastError['message'] ?? 'Unable to connect to Razorpay.';
    }
}

if ($connectError) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Failed to connect to Razorpay: ' . $connectError
    ]);
    exit;
}

$orderData = json_decode($response, true);

if ($httpCode !== 200 || !isset($orderData['id'])) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'error' => 'Failed to create Razorpay order',
        'razorpay_error' => $orderData['error']['description'] ?? $response
    ]);
    exit;
}

// Success - send order details
echo json_encode([
    'success' => true,
    'orderId' => $orderData['id'],
    'amount' => $amount,
    'amountDisplay' => number_format($amount / 100, 2),
    'currency' => RAZORPAY_CURRENCY,
    'keyId' => RAZORPAY_KEY_ID,
    'email' => $userEmail,
    'phone' => $userPhone,
    'name' => $userName,
    'memberId' => $memberId,
    'memberName' => $memberName,
]);
?>
