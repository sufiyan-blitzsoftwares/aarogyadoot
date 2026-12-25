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

ensureColumnExists($conn, 'vendor_master', 'paymentStatus', 'VARCHAR(30) NULL', null);
ensureColumnExists($conn, 'vendor_master', 'razorpay_order_id', 'VARCHAR(100) NULL', 'paymentStatus');
ensureColumnExists($conn, 'vendor_master', 'razorpay_payment_id', 'VARCHAR(100) NULL', 'razorpay_order_id');
ensureColumnExists($conn, 'vendor_master', 'razorpay_signature', 'VARCHAR(255) NULL', 'razorpay_payment_id');
ensureColumnExists($conn, 'vendor_master', 'razorpay_amount', 'INT NULL', 'razorpay_signature');
ensureColumnExists($conn, 'vendor_master', 'razorpay_payment_date', 'DATETIME NULL', 'razorpay_amount');

function generateVendorUniqueId($vendorId)
{
    return 'ADV' . str_pad((string) $vendorId, 4, '0', STR_PAD_LEFT);
}

function generateVendorTempId()
{
    return 'TMP' . str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);
}

function get_request_data(): array
{
    $postData = $_POST ?? [];
    if (!empty($postData)) {
        return $postData;
    }

    $raw = file_get_contents("php://input");
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

$data = get_request_data();

$vendorType = trim((string) ($data['vendorType'] ?? ''));
if ($vendorType === 'Other' && !empty($data['customVendorType'])) {
    $vendorType = trim((string) $data['customVendorType']);
}
$vendorName = trim((string) ($data['vendorName'] ?? ''));
$vendorFirmName = trim((string) ($data['vendorFirmName'] ?? ''));
$mobileNumber = preg_replace('/[^0-9]/', '', (string) ($data['mobileNumber'] ?? ''));
$addressLine1 = trim((string) ($data['addressLine1'] ?? ''));
$addressLine2 = trim((string) ($data['addressLine2'] ?? ''));
$taluka = trim((string) ($data['taluka'] ?? ''));
$district = trim((string) ($data['district'] ?? ''));
$pinCode = trim((string) ($data['pinCode'] ?? ''));
$city = trim((string) ($data['city'] ?? ''));
$state = trim((string) ($data['state'] ?? ''));
$discount = trim((string) ($data['discount'] ?? ''));
$openingTime = trim((string) ($data['openingTime'] ?? ''));
$closingTime = trim((string) ($data['closingTime'] ?? ''));
$password = (string) ($data['password'] ?? '');
$confirmPassword = (string) ($data['confirmPassword'] ?? '');
$paymentStatus = 'Free';
$razorpayOrderId = '';
$razorpayPaymentId = '';
$razorpaySignature = '';
$razorpayAmount = null;
$razorpayPaymentDate = null;

$profilePicture = '';
if (isset($_FILES['profilePicture']) && $_FILES['profilePicture']['error'] === UPLOAD_ERR_OK) {
    $uploadDir = __DIR__ . '/uploads/';
    if (!file_exists($uploadDir)) {
        mkdir($uploadDir, 0755, true);
    }

    $fileTmpPath = $_FILES['profilePicture']['tmp_name'];
    $fileName = uniqid() . '-' . basename($_FILES['profilePicture']['name']);
    $destPath = $uploadDir . $fileName;
    $publicPath = 'uploads/' . $fileName;

    if (move_uploaded_file($fileTmpPath, $destPath)) {
        $profilePicture = $publicPath;
    }
}

$userRole = 'vendor';
$email = trim((string) ($data['email'] ?? ''));

if ($email === '') {
    $email = "vendor{$mobileNumber}@aarogyadoot.local";
}

if (
    $vendorType === '' ||
    $vendorName === '' ||
    $vendorFirmName === '' ||
    $addressLine1 === '' ||
    $taluka === '' ||
    $district === '' ||
    $pinCode === '' ||
    $city === '' ||
    $state === '' ||
    $discount === '' ||
    $openingTime === '' ||
    $closingTime === '' ||
    $password === '' ||
    $confirmPassword === ''
) {
    echo json_encode(['status' => 'error', 'message' => 'Missing required vendor details.']);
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

// $hashedPassword = password_hash($password, PASSWORD_DEFAULT);
$hashedPassword = $password;

$sql_check = "SELECT * FROM login_master WHERE mobileNumber = ? OR email = ?";
$stmt = $conn->prepare($sql_check);
$stmt->bind_param("ss", $mobileNumber, $email);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    echo json_encode(['status' => 'error', 'message' => 'Mobile number already exists.']);
    exit;
}

// Insert into vendor_master table
$tempVendorId = generateVendorTempId();

// First, ensure the profilePicture column exists and is of correct type
$checkColumnSql = "SHOW COLUMNS FROM vendor_master LIKE 'profilePicture'";
$result = $conn->query($checkColumnSql);
if ($result->num_rows == 0) {
    $conn->query("ALTER TABLE vendor_master ADD COLUMN profilePicture TEXT AFTER closingTime");
} else {
    $row = $result->fetch_assoc();
    if (stripos($row['Type'], 'int') !== false) {
        $conn->query("ALTER TABLE vendor_master MODIFY COLUMN profilePicture TEXT");
    }
}

// Check if generatePin column exists and drop it
$checkGeneratePinSql = "SHOW COLUMNS FROM vendor_master LIKE 'generatePin'";
$result = $conn->query($checkGeneratePinSql);
if ($result->num_rows > 0) {
    $conn->query("ALTER TABLE vendor_master DROP COLUMN generatePin");
}

$sql_vendor_master = "INSERT INTO vendor_master (aarogyadootVendorId, vendorType, vendorName, vendorFirmName, mobileNumber, addressLine1, addressLine2, taluka, district, pinCode, city, state, discount, openingTime, closingTime, profilePicture, paymentStatus, razorpay_order_id, razorpay_payment_id, razorpay_signature, razorpay_amount, razorpay_payment_date) 
                      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
$stmt = $conn->prepare($sql_vendor_master);
$stmt->bind_param("ssssssssssssssssssssis", $tempVendorId, $vendorType, $vendorName, $vendorFirmName, $mobileNumber, $addressLine1, $addressLine2, $taluka, $district, $pinCode, $city, $state, $discount, $openingTime, $closingTime, $profilePicture, $paymentStatus, $razorpayOrderId, $razorpayPaymentId, $razorpaySignature, $razorpayAmount, $razorpayPaymentDate);

try {
    $conn->begin_transaction();

    if (!$stmt->execute()) {
        throw new Exception('Error registering vendor. Please try again later.');
    }

    $vendor_id = $conn->insert_id;
    $aarogyadootVendorId = generateVendorUniqueId($vendor_id);

    $sql_update_vendor_unique_id = "UPDATE vendor_master SET aarogyadootVendorId = ? WHERE vendor_id = ?";
    $stmt_vendor_unique_id = $conn->prepare($sql_update_vendor_unique_id);
    $stmt_vendor_unique_id->bind_param("si", $aarogyadootVendorId, $vendor_id);
    if (!$stmt_vendor_unique_id->execute()) {
        throw new Exception('Failed to generate vendor ID.');
    }

    $sql_login_master = "INSERT INTO login_master (mobileNumber, email, password, userRole) 
                         VALUES (?, ?, ?, ?)";
    $stmt_login = $conn->prepare($sql_login_master);
    $stmt_login->bind_param("ssss", $mobileNumber, $email, $hashedPassword, $userRole);

    if (!$stmt_login->execute()) {
        throw new Exception('Error creating login credentials. Please try again later.');
    }

    $login_id = $conn->insert_id;

    // Update vendor_master with the login_id
    $sql_update_vendor_master = "UPDATE vendor_master SET login_id = ? WHERE vendor_id = ?";
    $stmt_update = $conn->prepare($sql_update_vendor_master);
    $stmt_update->bind_param("ii", $login_id, $vendor_id);
    if (!$stmt_update->execute()) {
        throw new Exception('Failed to link vendor login.');
    }

    $conn->commit();

    echo json_encode([
        'status' => 'success',
        'vendor' => [
            'vendor_id' => $vendor_id,
            'aarogyadootVendorId' => $aarogyadootVendorId,
            'login_id' => $login_id,
            'userRole' => $userRole,
        ]
    ]);
} catch (Throwable $e) {
    $conn->rollback();
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => $e->getMessage() ?: 'Vendor registration failed.',
    ]);
}

$stmt->close();
$conn->close();
