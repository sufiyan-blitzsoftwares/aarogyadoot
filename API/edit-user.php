<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}
require_once 'db.php';

header('Content-Type: application/json');
$userData = $_POST;
$user_id = $userData['user_id'];

function ensureColumnExists(mysqli $conn, string $table, string $column, string $definition, ?string $after = null): void
{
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

    if ((int)($row['c'] ?? 0) > 0) {
        return;
    }

    $alterSql = "ALTER TABLE `$table` ADD COLUMN `$column` $definition";
    if ($after) {
        $alterSql .= " AFTER `$after`";
    }

    if (!$conn->query($alterSql)) {
        echo json_encode([
            'status' => 'error',
            'message' => "Failed to add missing column $column: " . $conn->error,
        ]);
        exit();
    }
}

ensureColumnExists($conn, 'user_master', 'billAmount', 'DECIMAL(10,2) NULL', 'paymentStatus');
ensureColumnExists($conn, 'user_master', 'relation', 'VARCHAR(50) NULL', 'billAmount');
ensureColumnExists($conn, 'user_master', 'hospitalName', 'VARCHAR(150) NULL', 'relation');
ensureColumnExists($conn, 'user_master', 'hospitalPhone', 'VARCHAR(30) NULL', 'hospitalName');
ensureColumnExists($conn, 'user_master', 'hospitalImage', 'VARCHAR(512) NULL', 'hospitalPhone');
ensureColumnExists($conn, 'user_master', 'hospitalBillPhoto', 'VARCHAR(512) NULL', 'hospitalImage');
ensureColumnExists($conn, 'user_master', 'upiScannerPhoto', 'VARCHAR(512) NULL', 'hospitalBillPhoto');

$uploadsDir = 'uploads/';
if (!is_dir($uploadsDir)) {
    mkdir($uploadsDir, 0755, true);
}

$uploadedFiles = [
    "adharCardFrontAttachment",
    "adharCardBackAttachment",
    "rationCardAttachment",
    "profilePicture",
    "doctorPrescription",
    "bloodReport",
    "xray",
    "sonography",
    "mri",
    "hospitalBill1",
    "hospitalBill2",
    "hospitalBill3",
];
$allowedFileTypes = ['image/jpeg', 'image/png', 'application/pdf'];

$protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off' || $_SERVER['SERVER_PORT'] == 443) ? "https" : "http";
$host = $_SERVER['HTTP_HOST'];
$scriptDir = dirname($_SERVER['SCRIPT_NAME']);
$baseURL = $protocol . "://" . $host . rtrim($scriptDir, '/') . '/';


$uploadDir = "uploads/UsersPaymentReceipt/";

// create folder if not exist
if (!is_dir($uploadDir)) {
    mkdir($uploadDir, 0777, true);
}

// get user id
$user_id = $_POST['user_id'] ?? null;

if (!$user_id) {
    echo json_encode([
        "status" => "error",
        "message" => "User ID missing"
    ]);
    exit;
}

// handle screenshot upload (no echoes here)
if (isset($_FILES['paymentScreenshot']) && $_FILES['paymentScreenshot']['error'] === UPLOAD_ERR_OK) {

    $file = $_FILES['paymentScreenshot'];

    $fileType = mime_content_type($file['tmp_name']);
    $allowedTypes = ['image/jpeg','image/png','image/gif','image/webp','application/pdf'];

    if (!in_array($fileType, $allowedTypes) || $file['size'] > 5242880) {
        echo json_encode([
            "status" => "error",
            "message" => "Invalid file type or size exceeded"
        ]);
        exit;
    }

    $fileExtension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    $fileName = uniqid("receipt_") . "." . $fileExtension;
    $targetFile = $uploadDir . $fileName;

    if (!move_uploaded_file($file['tmp_name'], $targetFile)) {
        echo json_encode([
            "status" => "error",
            "message" => "File upload failed"
        ]);
        exit;
    }

    $sql = "UPDATE user_master SET paymentScreenshot = ? WHERE user_id = ?";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("si", $targetFile, $user_id);
    $stmt->execute();
    $stmt->close();
}

// ⚡ Final single response
// echo json_encode([
//     "status" => "success",
//     "message" => "User updated successfully"
// ]);
foreach ($_FILES as $key => $file) {
    if ($file['error'] === UPLOAD_ERR_OK && $key !== 'paymentScreenshot') {
        if ($file['size'] > 2 * 1024 * 1024) {
            echo json_encode(['status' => 'error', 'message' => "File $file[name] exceeds the 2 MB limit"]);
            exit();
        }

        if (in_array($file['type'], $allowedFileTypes)) {
            $fileName = time() . '_' . basename($file['name']);
            $filePath = $uploadsDir . $fileName;

            if (move_uploaded_file($file['tmp_name'], $filePath)) {
                $uploadedFilePath = $baseURL . $filePath;
                $sql = "UPDATE user_master SET $key = ?, updated_at = CURRENT_TIMESTAMP WHERE user_id = ?";
                $stmt = $conn->prepare($sql);

                if (!$stmt) {
                    echo json_encode(['status' => 'error', 'message' => 'SQL prepare error: ' . $conn->error]);
                    exit();
                }

                $stmt->bind_param('si', $uploadedFilePath, $user_id);

                if (!$stmt->execute()) {
                    echo json_encode(['status' => 'error', 'message' => 'Failed to update file field in database']);
                    exit();
                }

                $stmt->close();
            } else {
                echo json_encode(['status' => 'error', 'message' => "Failed to upload file: $file[name]"]);
                exit();
            }
        } else {
            echo json_encode(['status' => 'error', 'message' => "Invalid file type for $file[name]"]);
            exit();
        }
    }
}

$requiredFields = ['firstName', 'lastName', 'mobileNumber', 'email', 'addressLine1', 'taluka', 'district', 'pinCode', 'city', 'state', 'userRole'];

foreach ($requiredFields as $field) {
    if (empty($userData[$field])) {
        echo json_encode(['status' => 'error', 'message' => "$field is required"]);
        exit();
    }
}

$optionalFields = [
    'subscriptionType',
    'paymentStatus',
    'billAmount',
    'relation',
    'hospitalName',
    'hospitalPhone',
    'hospitalImage',
    'hospitalBillPhoto',
    'upiScannerPhoto',
    'fatherName',
    'motherName',
    'brotherCount',
    'brotherDetails',
    'sisterCount',
    'sisterDetails',
    'childCount',
    'childDetails',
    'grandFatherName',
    'grandMotherName'
];

foreach ($optionalFields as $field) {
    if (!isset($userData[$field])) {
        $userData[$field] = null;
    }
}

// Family medical history (default to 'No' if not provided)
$diabetesFields = ['fatherDiabetes', 'motherDiabetes', 'wifeDiabetes', 'brotherDiabetes', 'sisterDiabetes', 'childDiabetes'];
$thyroidFields = ['fatherThyroid', 'motherThyroid', 'wifeThyroid', 'brotherThyroid', 'sisterThyroid', 'childThyroid'];

foreach (array_merge($diabetesFields, $thyroidFields) as $field) {
    if (!isset($userData[$field])) {
        $userData[$field] = 'No';
    }
}

$sql = "
    UPDATE user_master 
    SET 
        firstName = ?, 
        middleName = ?, 
        lastName = ?, 
        mobileNumber = ?, 
        email = ?, 
        addressLine1 = ?, 
        addressLine2 = ?, 
        taluka = ?, 
        district = ?, 
        pinCode = ?, 
        city = ?, 
        state = ?, 
        subscriptionType = ?,
        paymentStatus = ?,
        billAmount = ?,
        relation = ?,
        hospitalName = ?,
        hospitalPhone = ?,
        hospitalImage = ?,
        hospitalBillPhoto = ?,
        upiScannerPhoto = ?,
        fatherName = ?, 
        motherName = ?, 
        brotherCount = ?, 
        brotherDetails = ?, 
        sisterCount = ?, 
        sisterDetails = ?, 
        childCount = ?, 
        childDetails = ?, 
        grandFatherName = ?, 
        grandMotherName = ?, 
        fatherDiabetes = ?, 
        motherDiabetes = ?, 
        wifeDiabetes = ?, 
        brotherDiabetes = ?, 
        sisterDiabetes = ?, 
        childDiabetes = ?, 
        fatherThyroid = ?, 
        motherThyroid = ?, 
        wifeThyroid = ?, 
        brotherThyroid = ?, 
        sisterThyroid = ?, 
        childThyroid = ?, 
        updated_at = CURRENT_TIMESTAMP 
    WHERE user_id = ?
";

$stmt = $conn->prepare($sql);

$stmt->bind_param(
    str_repeat('s', 43) . 'i',
    $userData['firstName'],
    $userData['middleName'],
    $userData['lastName'],
    $userData['mobileNumber'],
    $userData['email'],
    $userData['addressLine1'],
    $userData['addressLine2'],
    $userData['taluka'],
    $userData['district'],
    $userData['pinCode'],
    $userData['city'],
    $userData['state'],
    $userData['subscriptionType'],
    $userData['paymentStatus'],
    $userData['billAmount'],
    $userData['relation'],
    $userData['hospitalName'],
    $userData['hospitalPhone'],
    $userData['hospitalImage'],
    $userData['hospitalBillPhoto'],
    $userData['upiScannerPhoto'],
    $userData['fatherName'],
    $userData['motherName'],
    $userData['brotherCount'],
    $userData['brotherDetails'],
    $userData['sisterCount'],
    $userData['sisterDetails'],
    $userData['childCount'],
    $userData['childDetails'],
    $userData['grandFatherName'],
    $userData['grandMotherName'],
    $userData['fatherDiabetes'],
    $userData['motherDiabetes'],
    $userData['wifeDiabetes'],
    $userData['brotherDiabetes'],
    $userData['sisterDiabetes'],
    $userData['childDiabetes'],
    $userData['fatherThyroid'],
    $userData['motherThyroid'],
    $userData['wifeThyroid'],
    $userData['brotherThyroid'],
    $userData['sisterThyroid'],
    $userData['childThyroid'],
    $user_id
);

if (!$stmt) {
    die("SQL prepare error: " . $conn->error);
}

if ($stmt->execute()) {

    $response = [
        'status' => "success",
        'message' => "User updated successfully.",
        'user' => $user_id,
    ];
    $userSql = "SELECT * FROM user_master WHERE user_id = ?";
    $userStmt = $conn->prepare($userSql);
    $userStmt->bind_param("i", $user_id);
    $userStmt->execute();
    $userResult = $userStmt->get_result();

    if ($userResult->num_rows > 0) {
        $userDetails = $userResult->fetch_assoc();
        $response['extraDetails'] = $userDetails;
    } else {
        $response['message'] = 'user details not found.';
    }

    echo json_encode($response);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Failed to update user']);
}

$stmt->close();
$conn->close();
