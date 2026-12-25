<?php
// require_once 'db.php';

// header('Content-Type: application/json');
// ini_set('display_errors', 1);
// error_reporting(E_ALL);

// // Use $_POST since frontend sends multipart/form-data
// $data = $_POST;

// // Defensive programming: assign with fallback values
// $firstName = isset($data['firstName']) ? $data['firstName'] : '';
// $middleName = isset($data['middleName']) ? $data['middleName'] : '';
// $lastName = isset($data['lastName']) ? $data['lastName'] : '';
// $mobileNumber = isset($data['mobileNumber']) ? preg_replace('/[^0-9]/', '', $data['mobileNumber']) : '';
// $email = isset($data['email']) ? filter_var($data['email'], FILTER_VALIDATE_EMAIL) : false;
// $aarogyadootIdNumber = isset($data['aarogyadootIdNumber']) ? trim($data['aarogyadootIdNumber']) : '';
// $addressLine1 = isset($data['addressLine1']) ? $data['addressLine1'] : '';
// $addressLine2 = isset($data['addressLine2']) ? $data['addressLine2'] : '';
// $taluka = isset($data['taluka']) ? $data['taluka'] : '';
// $district = isset($data['district']) ? $data['district'] : '';
// $pinCode = isset($data['pinCode']) ? $data['pinCode'] : '';
// $city = isset($data['city']) ? $data['city'] : '';
// $state = isset($data['state']) ? $data['state'] : '';
// $password = isset($data['password']) ? $data['password'] : '';
// $confirmPassword = isset($data['confirmPassword']) ? $data['confirmPassword'] : '';

// $userRole = 'member';
// $designation = 'inactive';
// $status = 'inactive';

// // Validations
// if ($email === false) {
//     echo json_encode(['status' => 'error', 'message' => 'Invalid email format.']);
//     exit;
// }

// if (!preg_match('/^[0-9]{10}$/', $mobileNumber)) {
//     echo json_encode(['status' => 'error', 'message' => 'Invalid mobile number format.']);
//     exit;
// }

// if ($password !== $confirmPassword) {
//     echo json_encode(['status' => 'error', 'message' => 'Passwords do not match.']);
//     exit;
// }

// $hashedPassword = $password; // Use password_hash($password, PASSWORD_DEFAULT) in production

// // Check if user already exists
// $sql_check = "SELECT * FROM login_master WHERE mobileNumber = ? OR email = ?";
// $stmt = $conn->prepare($sql_check);
// $stmt->bind_param("ss", $mobileNumber, $email);
// $stmt->execute();
// $result = $stmt->get_result();

// if ($result->num_rows > 0) {
//     echo json_encode(['status' => 'error', 'message' => 'Mobile number or email already exists.']);
//     exit;
// }

// // Insert into member_master
// $sql_member_master = "INSERT INTO member_master (
//     firstName, middleName, lastName, mobileNumber, email, aarogyadootIdNumber,
//     addressLine1, addressLine2, taluka, district, pinCode, city, state,
//     userRole, designation, status
// ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

// $stmt = $conn->prepare($sql_member_master);
// $stmt->bind_param(
//     "ssssssssssssssss",
//     $firstName, $middleName, $lastName, $mobileNumber, $email, $aarogyadootIdNumber,
//     $addressLine1, $addressLine2, $taluka, $district, $pinCode, $city, $state,
//     $userRole, $designation, $status
// );

// if ($stmt->execute()) {
//     $member_id = $conn->insert_id;

//     // Insert into login_master
//     $sql_login_master = "INSERT INTO login_master (mobileNumber, email, password, userRole) VALUES (?, ?, ?, ?)";
//     $stmt_login = $conn->prepare($sql_login_master);
//     $stmt_login->bind_param("ssss", $mobileNumber, $email, $hashedPassword, $userRole);

//     if ($stmt_login->execute()) {
//         $login_id = $stmt_login->insert_id;

//         // Update member_master with login_id
//         $sql_update_member_master = "UPDATE member_master SET login_id = ? WHERE member_id = ?";
//         $stmt_update = $conn->prepare($sql_update_member_master);
//         $stmt_update->bind_param("ii", $login_id, $member_id);
//         $stmt_update->execute();

//         echo json_encode([
//             'status' => 'success',
//             'user' => [
//                 'login_id' => $login_id,
//                 'member_id' => $member_id,
//                 'userRole' => $userRole
//             ]
//         ]);
//     } else {
//         echo json_encode(['status' => 'error', 'message' => 'Login creation failed.']);
//     }
// } else {
//     echo json_encode(['status' => 'error', 'message' => 'Member registration failed.']);
// }

// // Clean up
// $stmt->close();
// $conn->close();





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

ensureColumnExists($conn, 'member_master', 'razorpay_order_id', 'VARCHAR(100) NULL', 'payment_receipt');
ensureColumnExists($conn, 'member_master', 'razorpay_payment_id', 'VARCHAR(100) NULL', 'razorpay_order_id');
ensureColumnExists($conn, 'member_master', 'razorpay_signature', 'VARCHAR(255) NULL', 'razorpay_payment_id');
ensureColumnExists($conn, 'member_master', 'razorpay_amount', 'INT NULL', 'razorpay_signature');
ensureColumnExists($conn, 'member_master', 'razorpay_payment_date', 'DATETIME NULL', 'razorpay_amount');

/**
 * Member payment screenshot: saved under API/uploads/member-reciepts/ (folder name as on server).
 * DB stores relative path e.g. uploads/member-reciepts/mr_xxx_receipt.png
 */
function save_member_payment_receipt_upload(array $file)
{
    if (!isset($file['tmp_name']) || (int)($file['error'] ?? UPLOAD_ERR_NO_FILE) !== UPLOAD_ERR_OK) {
        return null;
    }
    $rel = 'uploads/member-receipts/';
    $abs = __DIR__ . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $rel);
    if (!is_dir($abs)) {
        if (!mkdir($abs, 0775, true) && !is_dir($abs)) {
            return null;
        }
    }
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    $mime = $finfo ? finfo_file($finfo, $file['tmp_name']) : '';
    $allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];
    if (!in_array($mime, $allowed, true) || (int)($file['size'] ?? 0) > 5242880) {
        return null;
    }
    $safe = preg_replace('/[^a-zA-Z0-9._-]/', '_', basename($file['name'] ?? 'file'));
    $fileName = uniqid('mr_', true) . '_' . $safe;
    $destAbs = $abs . $fileName;
    if (!move_uploaded_file($file['tmp_name'], $destAbs)) {
        return null;
    }
    return $rel . $fileName;
}

$data = $_POST;
$action = isset($data['action']) ? $data['action'] : 'add';

if (!in_array($action, ['add', 'update', 'delete'])) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid action']);
    exit;
}

// For update and delete
$member_id = isset($data['member_id']) ? intval($data['member_id']) : 0;

if ($action === 'delete') {
    if ($member_id <= 0) {
        echo json_encode(['status' => 'error', 'message' => 'Invalid member ID for delete']);
        exit;
    }

    // First get login_id
    $stmt = $conn->prepare("SELECT login_id FROM member_master WHERE member_id = ?");
    $stmt->bind_param("i", $member_id);
    $stmt->execute();
    $result = $stmt->get_result();
    $login_id = 0;
    if ($row = $result->fetch_assoc()) {
        $login_id = $row['login_id'];
    }

    // Delete member
    $stmt = $conn->prepare("DELETE FROM member_master WHERE member_id = ?");
    $stmt->bind_param("i", $member_id);
    $stmt->execute();

    // Delete login
    if ($login_id) {
        $stmt = $conn->prepare("DELETE FROM login_master WHERE login_id = ?");
        $stmt->bind_param("i", $login_id);
        $stmt->execute();
    }

    echo json_encode(['status' => 'success', 'message' => 'Member deleted successfully']);
    $conn->close();
    exit;
}

// Shared for add/update
$firstName = $data['firstName'] ?? '';
$middleName = $data['middleName'] ?? '';
$lastName = $data['lastName'] ?? '';
$mobileNumber = preg_replace('/[^0-9]/', '', $data['mobileNumber'] ?? '');
$email = filter_var($data['email'] ?? '', FILTER_VALIDATE_EMAIL);
$aarogyadootIdNumber = trim($data['aarogyadootIdNumber'] ?? '');
$addressLine1 = $data['addressLine1'] ?? '';
$addressLine2 = $data['addressLine2'] ?? '';
$taluka = $data['taluka'] ?? '';
$district = $data['district'] ?? '';
$pinCode = $data['pinCode'] ?? '';
$city = $data['city'] ?? '';
$state = $data['state'] ?? '';
$designation = $data['designation'] ?? 'inactive';
$status = $data['status'] ?? 'inactive';
$userRole = 'member';
$razorpayOrderId = trim($data['razorpay_order_id'] ?? '');
$razorpayPaymentId = trim($data['razorpay_payment_id'] ?? '');
$razorpaySignature = trim($data['razorpay_signature'] ?? '');
$razorpayAmount = isset($data['razorpay_amount']) ? (int) $data['razorpay_amount'] : null;
$razorpayPaymentDate = trim($data['razorpay_payment_date'] ?? '');

if (!$email) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid email format.']);
    exit;
}
if (!preg_match('/^[0-9]{10}$/', $mobileNumber)) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid mobile number format.']);
    exit;
}

if ($action === 'update') {
    $payment_receipt_new = null;
    if (isset($_FILES['paymentReceipt']) && (int)$_FILES['paymentReceipt']['error'] === UPLOAD_ERR_OK) {
        $payment_receipt_new = save_member_payment_receipt_upload($_FILES['paymentReceipt']);
        if ($payment_receipt_new === null) {
            echo json_encode(['status' => 'error', 'message' => 'Payment receipt upload failed. Use JPG, PNG, GIF, WebP or PDF (max 5MB).']);
            exit;
        }
    }

    if ($payment_receipt_new) {
        $sql = "UPDATE member_master SET
            firstName = ?, middleName = ?, lastName = ?, mobileNumber = ?, email = ?, aarogyadootIdNumber = ?,
            addressLine1 = ?, addressLine2 = ?, taluka = ?, district = ?, pinCode = ?, city = ?, state = ?,
            designation = ?, status = ?, payment_receipt = ?, updated_at = NOW()
            WHERE member_id = ?";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param(
            'ssssssssssssssssi',
            $firstName,
            $middleName,
            $lastName,
            $mobileNumber,
            $email,
            $aarogyadootIdNumber,
            $addressLine1,
            $addressLine2,
            $taluka,
            $district,
            $pinCode,
            $city,
            $state,
            $designation,
            $status,
            $payment_receipt_new,
            $member_id
        );
    } else {
        $sql = "UPDATE member_master SET
            firstName = ?, middleName = ?, lastName = ?, mobileNumber = ?, email = ?, aarogyadootIdNumber = ?,
            addressLine1 = ?, addressLine2 = ?, taluka = ?, district = ?, pinCode = ?, city = ?, state = ?,
            designation = ?, status = ?, updated_at = NOW()
            WHERE member_id = ?";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param(
            'sssssssssssssssi',
            $firstName,
            $middleName,
            $lastName,
            $mobileNumber,
            $email,
            $aarogyadootIdNumber,
            $addressLine1,
            $addressLine2,
            $taluka,
            $district,
            $pinCode,
            $city,
            $state,
            $designation,
            $status,
            $member_id
        );
    }

    if ($stmt->execute()) {
        echo json_encode(['status' => 'success', 'message' => 'Member updated successfully']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Failed to update member']);
    }

    $stmt->close();
    $conn->close();
    exit;
}

// ADD MEMBER - default
$password = $data['password'] ?? '';
$confirmPassword = $data['confirmPassword'] ?? '';

if ($password !== $confirmPassword) {
    echo json_encode(['status' => 'error', 'message' => 'Passwords do not match.']);
    exit;
}

$hashedPassword = $password; // Use password_hash() in real projects

// Check if already exists
$sql_check = "SELECT * FROM login_master WHERE mobileNumber = ? OR email = ?";
$stmt = $conn->prepare($sql_check);
$stmt->bind_param("ss", $mobileNumber, $email);
$stmt->execute();
$result = $stmt->get_result();
if ($result->num_rows > 0) {
    echo json_encode(['status' => 'error', 'message' => 'Mobile number or email already exists.']);
    exit;
}

$payment_receipt = null;
if (isset($_FILES['paymentReceipt']) && (int)$_FILES['paymentReceipt']['error'] === UPLOAD_ERR_OK) {
    $payment_receipt = save_member_payment_receipt_upload($_FILES['paymentReceipt']);
}

// Insert into member_master (path: uploads/member-reciepts/...)
$sql = "INSERT INTO member_master (
    firstName, middleName, lastName, mobileNumber, email, aarogyadootIdNumber,
    addressLine1, addressLine2, taluka, district, pinCode, city, state,
    userRole, designation, status, payment_receipt,
    razorpay_order_id, razorpay_payment_id, razorpay_signature, razorpay_amount, razorpay_payment_date
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
$stmt = $conn->prepare($sql);
$stmt->bind_param(
    'ssssssssssssssssssssis',
    $firstName,
    $middleName,
    $lastName,
    $mobileNumber,
    $email,
    $aarogyadootIdNumber,
    $addressLine1,
    $addressLine2,
    $taluka,
    $district,
    $pinCode,
    $city,
    $state,
    $userRole,
    $designation,
    $status,
    $payment_receipt,
    $razorpayOrderId,
    $razorpayPaymentId,
    $razorpaySignature,
    $razorpayAmount,
    $razorpayPaymentDate
);
if ($stmt->execute()) {
    $member_id = $conn->insert_id;

    $sql = "INSERT INTO login_master (mobileNumber, email, password, userRole) VALUES (?, ?, ?, ?)";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("ssss", $mobileNumber, $email, $hashedPassword, $userRole);
    if ($stmt->execute()) {
        $login_id = $stmt->insert_id;
        $sql = "UPDATE member_master SET login_id = ? WHERE member_id = ?";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("ii", $login_id, $member_id);
        $stmt->execute();

        echo json_encode([
            'status' => 'success',
            'user' => [
                'login_id' => $login_id,
                'member_id' => $member_id,
                'userRole' => $userRole
            ]
        ]);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Login creation failed.']);
    }
} else {
    echo json_encode(['status' => 'error', 'message' => 'Member registration failed.']);
}

$conn->close();
