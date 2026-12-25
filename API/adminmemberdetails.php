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

function generate_aarogyadoot_id(int $login_id): string
{
    return 'ADOOT' . str_pad((string) $login_id, 6, '0', STR_PAD_LEFT);
}

// Support both JSON and form POST
$contentType = $_SERVER["CONTENT_TYPE"] ?? '';
$data = (stripos($contentType, 'application/json') !== false) ? json_decode(file_get_contents("php://input"), true) : $_POST;

$action = $data['action'] ?? '';
if (!in_array($action, ['add', 'update', 'delete'])) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid action']);
    exit;
}

// DELETE
if ($action === 'delete') {
    $member_id = intval($data['member_id'] ?? 0);
    if ($member_id <= 0) {
        echo json_encode(['status' => 'error', 'message' => 'Invalid member ID']);
        exit;
    }

    $stmt = $conn->prepare("SELECT login_id FROM member_master WHERE member_id = ?");
    $stmt->bind_param("i", $member_id);
    $stmt->execute();
    $result = $stmt->get_result();
    $login_id = $result->fetch_assoc()['login_id'] ?? 0;

    $stmt = $conn->prepare("DELETE FROM member_master WHERE member_id = ?");
    $stmt->bind_param("i", $member_id);
    $stmt->execute();

    if ($login_id) {
        $stmt = $conn->prepare("DELETE FROM login_master WHERE login_id = ?");
        $stmt->bind_param("i", $login_id);
        $stmt->execute();
    }

    echo json_encode(['status' => 'success', 'message' => 'Member deleted successfully']);
    exit;
}

// Common inputs
$member_id = intval($data['member_id'] ?? 0);
$firstName = trim($data['firstName'] ?? '');
$middleName = trim($data['middleName'] ?? '');
$lastName = trim($data['lastName'] ?? '');
$mobileNumber = preg_replace('/\D/', '', $data['mobileNumber'] ?? '');
$email = trim($data['email'] ?? '');
$aarogyadootIdNumber = trim($data['aarogyadootIdNumber'] ?? '');
$addressLine1 = trim($data['addressLine1'] ?? '');
$addressLine2 = trim($data['addressLine2'] ?? '');
$taluka = trim($data['taluka'] ?? '');
$district = trim($data['district'] ?? '');
$pinCode = trim($data['pinCode'] ?? '');
$city = trim($data['city'] ?? '');
$state = trim($data['state'] ?? '');
$userRole = 'member';
$designation = trim($data['designation'] ?? '');
$reports_to_role = trim($data['reports_to_role'] ?? '');
$reports_to_member_id = intval($data['reports_to_member_id'] ?? 0);
$status = trim($data['status'] ?? 'inactive');
$password = trim($data['password'] ?? '');
$confirmPassword = trim($data['confirmPassword'] ?? '');
$paymentReceipt = null;

if (isset($_FILES['paymentReceipt']) && (int)($_FILES['paymentReceipt']['error'] ?? UPLOAD_ERR_NO_FILE) === UPLOAD_ERR_OK) {
    $paymentReceipt = save_member_payment_receipt_upload($_FILES['paymentReceipt']);
    if ($paymentReceipt === null) {
        echo json_encode(['status' => 'error', 'message' => 'Payment receipt upload failed. Use JPG, PNG, GIF, WebP or PDF (max 5MB).']);
        exit;
    }
}

// Validation
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid email']);
    exit;
}
if (!preg_match('/^[0-9]{10}$/', $mobileNumber)) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid mobile number']);
    exit;
}

// UPDATE
if ($action === 'update') {
    if ($member_id <= 0) {
        echo json_encode(['status' => 'error', 'message' => 'Missing member ID']);
        exit;
    }

    $updated_at = date('Y-m-d H:i:s');

    if ($paymentReceipt !== null) {
        $stmt = $conn->prepare("UPDATE member_master SET 
            firstName=?, middleName=?, lastName=?, mobileNumber=?, email=?, aarogyadootIdNumber=?,
            addressLine1=?, addressLine2=?, taluka=?, district=?, pinCode=?, city=?, state=?,
            designation=?, reports_to_role=?, reports_to_member_id=?, status=?, payment_receipt=?, updated_at=? WHERE member_id=?");

        $stmt->bind_param(
            "sssssssssssssssisssi",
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
            $reports_to_role,
            $reports_to_member_id,
            $status,
            $paymentReceipt,
            $updated_at,
            $member_id
        );
    } else {
        $stmt = $conn->prepare("UPDATE member_master SET 
            firstName=?, middleName=?, lastName=?, mobileNumber=?, email=?, aarogyadootIdNumber=?,
            addressLine1=?, addressLine2=?, taluka=?, district=?, pinCode=?, city=?, state=?,
            designation=?, reports_to_role=?, reports_to_member_id=?, status=?, updated_at=? WHERE member_id=?");

        $stmt->bind_param(
            "sssssssssssssssissi",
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
            $reports_to_role,
            $reports_to_member_id,
            $status,
            $updated_at,
            $member_id
        );
    }

    if (!$stmt->execute()) {
        echo json_encode(['status' => 'error', 'message' => 'Update failed: ' . $stmt->error]);
        exit;
    }

    $isApproved = strtolower(trim((string) $status)) === 'active'
        && trim((string) $designation) !== ''
        && strtolower(trim((string) $designation)) !== 'inactive';

    if ($isApproved && trim((string) $aarogyadootIdNumber) === '') {
        $stmt = $conn->prepare("SELECT login_id, aarogyadootIdNumber FROM member_master WHERE member_id = ?");
        $stmt->bind_param("i", $member_id);
        $stmt->execute();
        $result = $stmt->get_result();
        $memberRow = $result->fetch_assoc() ?: [];
        $login_id = (int) ($memberRow['login_id'] ?? 0);
        $existingId = trim((string) ($memberRow['aarogyadootIdNumber'] ?? ''));

        if ($login_id > 0 && $existingId === '') {
            $generatedAarogyadootId = generate_aarogyadoot_id($login_id);
            $stmt = $conn->prepare("UPDATE member_master SET aarogyadootIdNumber=? WHERE member_id=?");
            $stmt->bind_param("si", $generatedAarogyadootId, $member_id);
            $stmt->execute();
        }
    }

    if (!empty($password)) {
        if ($password !== $confirmPassword) {
            echo json_encode(['status' => 'error', 'message' => 'Passwords do not match']);
            exit;
        }

        $hashedPassword = $password;

        $stmt = $conn->prepare("SELECT login_id FROM member_master WHERE member_id = ?");
        $stmt->bind_param("i", $member_id);
        $stmt->execute();
        $result = $stmt->get_result();
        $login_id = $result->fetch_assoc()['login_id'] ?? 0;

        if ($login_id > 0) {
            $stmt = $conn->prepare("UPDATE login_master SET password=? WHERE login_id=?");
            $stmt->bind_param("si", $hashedPassword, $login_id);
            $stmt->execute();
        }
    }

    echo json_encode(['status' => 'success', 'message' => 'Member updated successfully']);
    exit;
}

// ADD
if ($password !== $confirmPassword) {
    echo json_encode(['status' => 'error', 'message' => 'Passwords do not match']);
    exit;
}

$hashedPassword = password_hash($password, PASSWORD_DEFAULT);

$stmt = $conn->prepare("SELECT login_id FROM login_master WHERE mobileNumber = ? OR email = ?");
$stmt->bind_param("ss", $mobileNumber, $email);
$stmt->execute();
if ($stmt->get_result()->num_rows > 0) {
    echo json_encode(['status' => 'error', 'message' => 'Mobile number or email already exists']);
    exit;
}

$stmt = $conn->prepare("INSERT INTO member_master (
    firstName, middleName, lastName, mobileNumber, email, aarogyadootIdNumber,
    addressLine1, addressLine2, taluka, district, pinCode, city, state,
    userRole, designation, reports_to_role, reports_to_member_id, status, payment_receipt, added_at
) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())");

$stmt->bind_param(
    "ssssssssssssssssiss",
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
    $reports_to_role,
    $reports_to_member_id,
    $status,
    $paymentReceipt
);

if ($stmt->execute()) {
    $member_id = $conn->insert_id;

    $stmt = $conn->prepare("INSERT INTO login_master (mobileNumber, email, password, userRole) VALUES (?, ?, ?, ?)");
    $stmt->bind_param("ssss", $mobileNumber, $email, $hashedPassword, $userRole);
    if ($stmt->execute()) {
        $login_id = $stmt->insert_id;
        $isApproved = strtolower(trim((string) $status)) === 'active'
            && trim((string) $designation) !== ''
            && strtolower(trim((string) $designation)) !== 'inactive';
        $finalAarogyadootId = $isApproved ? trim((string) $aarogyadootIdNumber) : '';
        if ($isApproved && $finalAarogyadootId === '') {
            $finalAarogyadootId = generate_aarogyadoot_id($login_id);
        }
        $stmt = $conn->prepare("UPDATE member_master SET login_id=?, aarogyadootIdNumber=? WHERE member_id=?");
        $stmt->bind_param("isi", $login_id, $finalAarogyadootId, $member_id);
        $stmt->execute();

        echo json_encode(['status' => 'success', 'message' => 'Member added successfully']);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Login creation failed']);
    }
} else {
    echo json_encode(['status' => 'error', 'message' => 'Member creation failed']);
}

$conn->close();
?>
