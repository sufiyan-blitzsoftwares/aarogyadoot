<?php

// CORS headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

// Preflight request handle
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

header("Content-Type: application/json");

require_once 'db.php';

$data = $_POST;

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

ensureColumnExists($conn, 'user_master', 'razorpay_order_id', 'VARCHAR(100) NULL', 'paymentStatus');
ensureColumnExists($conn, 'user_master', 'razorpay_payment_id', 'VARCHAR(100) NULL', 'razorpay_order_id');
ensureColumnExists($conn, 'user_master', 'razorpay_signature', 'VARCHAR(255) NULL', 'razorpay_payment_id');
ensureColumnExists($conn, 'user_master', 'razorpay_amount', 'INT NULL', 'razorpay_signature');
ensureColumnExists($conn, 'user_master', 'razorpay_payment_date', 'DATETIME NULL', 'razorpay_amount');
ensureColumnExists($conn, 'user_master', 'aarogyadootUserId', 'VARCHAR(30) NULL', 'aarogyadootCardNumber');

$firstName = $data['firstName'] ?? '';
$middleName = $data['middleName'] ?? '';
$lastName = $data['lastName'] ?? '';
$mobileNumber = preg_replace('/[^0-9]/', '', $data['mobileNumber'] ?? '');
$email = filter_var($data['email'] ?? '', FILTER_VALIDATE_EMAIL);

/* Member ID handling */
$aarogyadootMemberId = trim($data['aarogyadootMemberId'] ?? "NO");
if (empty($aarogyadootMemberId) || $aarogyadootMemberId === 'NO') {
    $aarogyadootMemberId = "NO";
} elseif (preg_match('/^Member#(\d+)$/i', $aarogyadootMemberId, $m)) {
    $mid = (int) $m[1];
    $lookup = $conn->prepare("SELECT aarogyadootIdNumber FROM member_master WHERE member_id = ?");
    $lookup->bind_param("i", $mid);
    $lookup->execute();
    $row = $lookup->get_result()->fetch_assoc();
    $aarogyadootMemberId = $row && !empty(trim($row['aarogyadootIdNumber'] ?? '')) ? trim($row['aarogyadootIdNumber']) : 'ADOOT' . str_pad($mid, 6, '0', STR_PAD_LEFT);
    $lookup->close();
}

$paymentStatus = strtolower(trim($data['paymentStatus'] ?? 'pending'));
$razorpayOrderId = trim($data['razorpay_order_id'] ?? '');
$razorpayPaymentId = trim($data['razorpay_payment_id'] ?? '');
$razorpaySignature = trim($data['razorpay_signature'] ?? '');
$razorpayAmount = isset($data['razorpay_amount']) ? (int) $data['razorpay_amount'] : null;
$razorpayPaymentDate = trim($data['razorpay_payment_date'] ?? '');

$addressLine1 = $data['addressLine1'] ?? '';
$addressLine2 = $data['addressLine2'] ?? '';
$taluka = $data['taluka'] ?? '';
$district = $data['district'] ?? '';
$pinCode = $data['pinCode'] ?? '';
$city = $data['city'] ?? $district;
$state = $data['state'] ?? '';

$password = $data['password'] ?? '';
$confirmPassword = $data['confirmPassword'] ?? '';

$userRole = 'user';


// Legacy manual payment screenshots are optional. Razorpay payment ID is the proof for paid registrations.
$paymentScreenshot = null;

$uploadDirRelative = "uploads/UsersPaymentReceipts/";
$uploadDirAbsolute = __DIR__ . DIRECTORY_SEPARATOR . $uploadDirRelative;

if (isset($_FILES['paymentScreenshot']) && $_FILES['paymentScreenshot']['error'] === UPLOAD_ERR_OK) {
    if (!is_dir($uploadDirAbsolute)) {
        if (!mkdir($uploadDirAbsolute, 0777, true) && !is_dir($uploadDirAbsolute)) {
            echo json_encode(['status' => 'error', 'message' => 'Unable to create upload directory for payment screenshot.']);
            exit;
        }
    }

    $fileType = mime_content_type($_FILES['paymentScreenshot']['tmp_name']);
    $allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];

    if (in_array($fileType, $allowedTypes) && $_FILES['paymentScreenshot']['size'] <= 5242880) {

        $fileName = uniqid() . "_" . basename($_FILES['paymentScreenshot']['name']);
        $targetFileAbsolute = $uploadDirAbsolute . $fileName;
        $targetFileRelative = $uploadDirRelative . $fileName;

        if (move_uploaded_file($_FILES['paymentScreenshot']['tmp_name'], $targetFileAbsolute)) {
            $paymentScreenshot = $targetFileRelative;
        } else {
            echo json_encode(['status' => 'error', 'message' => 'Failed to upload payment screenshot.']);
            exit;
        }
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Invalid payment screenshot file or file too large (max 5MB).']);
        exit;
    }
}

if ($paymentStatus === 'paid' && empty($razorpayPaymentId)) {
    echo json_encode(['status' => 'error', 'message' => 'Razorpay payment verification is required when payment status is paid.']);
    exit;
}

if ($email === false) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid email format.']);
    exit;
}

if (!preg_match('/^[0-9]{10}$/', $mobileNumber)) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid mobile number format.']);
    exit;
}

if ($password !== $confirmPassword) {
    echo json_encode(['status' => 'error', 'message' => 'Passwords do not match.']);
    exit;
}

// $hashedPassword = password_hash( $password, PASSWORD_DEFAULT);
$hashedPassword = $password;

$sql_check = "SELECT * FROM login_master WHERE mobileNumber = ? OR email = ?";
$stmt = $conn->prepare($sql_check);
$stmt->bind_param("ss", $mobileNumber, $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    echo json_encode(['status' => 'error', 'message' => 'Mobile number or email already exists.']);
    exit;
}

// Auto-generate aarogyadootCardNumber in format ADUSER000001
$sql_max_id = "SELECT COUNT(*) as total FROM user_master";
$result_max = $conn->query($sql_max_id);
$row_max = $result_max->fetch_assoc();
$next_id = ($row_max['total'] ?? 0) + 1;
$aarogyadootCardNumber = 'ADUSER' . str_pad($next_id, 6, '0', STR_PAD_LEFT);

$sql_user_master = "INSERT INTO user_master (firstName, middleName, lastName, mobileNumber, email, aarogyadootCardNumber, aarogyadootMemberId, paymentStatus, paymentScreenshot, addressLine1, addressLine2, taluka, district, pinCode, city, state, userRole, razorpay_order_id, razorpay_payment_id, razorpay_signature, razorpay_amount, razorpay_payment_date) 
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
$stmt = $conn->prepare($sql_user_master);
$stmt->bind_param("ssssssssssssssssssssis", $firstName, $middleName, $lastName, $mobileNumber, $email, $aarogyadootCardNumber, $aarogyadootMemberId, $paymentStatus, $paymentScreenshot, $addressLine1, $addressLine2, $taluka, $district, $pinCode, $city, $state, $userRole, $razorpayOrderId, $razorpayPaymentId, $razorpaySignature, $razorpayAmount, $razorpayPaymentDate);

if ($stmt->execute()) {
    $user_id = $conn->insert_id;

    $sql_login_master = "INSERT INTO login_master (mobileNumber, email, password, userRole) 
                         VALUES (?, ?, ?, ?)";
    $stmt_login = $conn->prepare($sql_login_master);
    $stmt_login->bind_param("ssss", $mobileNumber, $email, $hashedPassword, $userRole);

    if ($stmt_login->execute()) {
        $login_id = $conn->insert_id;

        $sql_update_user_master = "UPDATE user_master SET login_id = ? WHERE user_id = ?";
        $stmt_update = $conn->prepare($sql_update_user_master);
        $stmt_update->bind_param("ii", $login_id, $user_id);
        $stmt_update->execute();

        // ✅ Generate aarogyadootUserId after successful payment (AFTER payment is marked as 'Paid')
        $aarogyadootUserId = null;
        if ($paymentStatus === 'paid') {
            // Generate unique aarogyadootUserId in format ADUSER + padded number.
            $sql_get_max_id = "SELECT MAX(CAST(SUBSTRING(aarogyadootUserId, 7) AS UNSIGNED)) AS max_user_number
                               FROM user_master
                               WHERE aarogyadootUserId REGEXP '^ADUSER[0-9]+$'";
            $result_max_id = $conn->query($sql_get_max_id);
            
            $row_max_id = $result_max_id ? $result_max_id->fetch_assoc() : null;
            $nextId = (int)($row_max_id['max_user_number'] ?? 0) + 1;
            
            $aarogyadootUserId = "ADUSER" . str_pad($nextId, 12, '0', STR_PAD_LEFT);
            
            // Update user with the generated aarogyadootUserId
            $sql_update_user_id = "UPDATE user_master SET aarogyadootUserId = ? WHERE user_id = ?";
            $stmt_update_id = $conn->prepare($sql_update_user_id);
            $stmt_update_id->bind_param("si", $aarogyadootUserId, $user_id);
            if (!$stmt_update_id->execute()) {
                echo json_encode(['status' => 'error', 'message' => 'Payment succeeded, but user ID could not be generated. Please contact support.']);
                exit;
            }
            $stmt_update_id->close();
        }

        $response = [
            'status' => "success",
            'user_id' => $user_id,
            'aarogyadootUserId' => $aarogyadootUserId,
            'user' => [
                'user_id' => $user_id,
                'login_id' => $login_id,
                'userRole' => $userRole,
                'paymentStatus' => $paymentStatus,
                'aarogyadootUserId' => $aarogyadootUserId,
            ]
        ];
        echo json_encode($response);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Error creating login credentials. Please try again later.']);
    }
} else {
    echo json_encode(['status' => 'error', 'message' => 'Error registering user. Please try again later.']);
}

$stmt->close();
$conn->close();
