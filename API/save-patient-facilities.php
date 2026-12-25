<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once 'db.php';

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
        http_response_code(500);
        echo json_encode([
            'status' => 'error',
            'message' => "Failed to add missing column $column: " . $conn->error,
        ]);
        exit;
    }
}

ensureColumnExists($conn, 'user_master', 'patientName', 'VARCHAR(150) NULL', 'paymentStatus');
ensureColumnExists($conn, 'user_master', 'billAmount', 'DECIMAL(10,2) NULL', 'patientName');
ensureColumnExists($conn, 'user_master', 'relation', 'VARCHAR(50) NULL', 'billAmount');
ensureColumnExists($conn, 'user_master', 'patientImage', 'VARCHAR(512) NULL', 'relation');
ensureColumnExists($conn, 'user_master', 'hospitalName', 'VARCHAR(150) NULL', 'patientImage');
ensureColumnExists($conn, 'user_master', 'hospitalPhone', 'VARCHAR(30) NULL', 'hospitalName');
ensureColumnExists($conn, 'user_master', 'hospitalBillPhoto', 'VARCHAR(512) NULL', 'hospitalPhone');
ensureColumnExists($conn, 'user_master', 'upiScannerPhoto', 'VARCHAR(512) NULL', 'hospitalBillPhoto');
ensureColumnExists($conn, 'user_master', 'adminPaymentAmount', 'DECIMAL(10,2) NULL', 'upiScannerPhoto');
ensureColumnExists($conn, 'user_master', 'adminPaymentScreenshot', 'VARCHAR(512) NULL', 'adminPaymentAmount');

$user_id = isset($_POST['user_id']) ? (int)$_POST['user_id'] : 0;
$patientName = trim((string)($_POST['patientName'] ?? ''));
$billAmount = trim((string)($_POST['billAmount'] ?? ''));
$relation = trim((string)($_POST['relation'] ?? 'Self'));
$family_member_id = isset($_POST['family_member_id']) ? (int) $_POST['family_member_id'] : 0;
$hospitalName = trim((string)($_POST['hospitalName'] ?? ''));
$hospitalPhone = trim((string)($_POST['hospitalPhone'] ?? ''));
$adminPaymentAmount = trim((string)($_POST['adminPaymentAmount'] ?? ''));
$skipFamilyLookup = isset($_POST['skipFamilyLookup']) && (string)$_POST['skipFamilyLookup'] === '1';

if ($user_id <= 0) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'User ID is required.']);
    exit;
}

if ($relation === '') {
    $relation = 'Self';
}

$family_member_name = trim($patientName);
$family_member_relation = '';
if (!$skipFamilyLookup && $relation !== 'Self' && $family_member_name === '') {
    // 1. Try to find in user_family_members table
    $familySql = "SELECT family_member_id, name, relation
                  FROM user_family_members
                  WHERE user_id = ?
                    AND (
                        family_member_id = ?
                        OR LOWER(TRIM(relation)) = LOWER(TRIM(?))
                    )
                  ORDER BY family_member_id DESC
                  LIMIT 1";
    $familyStmt = $conn->prepare($familySql);
    if ($familyStmt) {
        $familyStmt->bind_param("iis", $user_id, $family_member_id, $relation);
        $familyStmt->execute();
        $familyRow = $familyStmt->get_result()->fetch_assoc() ?: [];
        $familyStmt->close();

        $family_member_name = trim((string) ($familyRow['name'] ?? ''));
        $family_member_relation = trim((string) ($familyRow['relation'] ?? ''));
    }

    // 2. If not found, try to find in user_master table columns
    if ($family_member_name === '') {
        $userMasterSql = "SELECT fatherName, motherName, WifeName, brotherDetails, 
                                 sisterDetails, childDetails, 
                                 grandFatherName, grandMotherName
                          FROM user_master WHERE user_id = ? LIMIT 1";
        $userMasterStmt = $conn->prepare($userMasterSql);
        if ($userMasterStmt) {
            $userMasterStmt->bind_param("i", $user_id);
            $userMasterStmt->execute();
            $userMasterRow = $userMasterStmt->get_result()->fetch_assoc() ?: [];
            $userMasterStmt->close();

            $relLower = strtolower($relation);
            if ($relLower === 'father') $family_member_name = $userMasterRow['fatherName'] ?? '';
            else if ($relLower === 'mother') $family_member_name = $userMasterRow['motherName'] ?? '';
            else if ($relLower === 'wife' || $relLower === 'spouse' || $relLower === 'husband') $family_member_name = $userMasterRow['WifeName'] ?? '';
            else if ($relLower === 'son') $family_member_name = $userMasterRow['childDetails'] ?? '';
            else if ($relLower === 'daughter') $family_member_name = $userMasterRow['childDetails'] ?? '';
            else if ($relLower === 'brother') $family_member_name = $userMasterRow['brotherDetails'] ?? '';
            else if ($relLower === 'sister') $family_member_name = $userMasterRow['sisterDetails'] ?? '';
            else if ($relLower === 'grandfather') $family_member_name = $userMasterRow['grandFatherName'] ?? '';
            else if ($relLower === 'grandmother') $family_member_name = $userMasterRow['grandMotherName'] ?? '';

            if ($family_member_name !== '') {
                $family_member_relation = $relation;
            }
        }
    }

    if ($family_member_name === '' && strtolower($relation) !== 'other') {
        http_response_code(400);
        echo json_encode([
            'status' => 'error',
            'message' => 'Please add this family member first before using patient facilities for them.',
        ]);
        exit;
    }

    $relation = $family_member_relation ?: $relation;
}

if ($hospitalName === '') {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Hospital name is required.']);
    exit;
}

if ($hospitalPhone === '') {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Hospital phone number is required.']);
    exit;
}

$hospitalPhoneDigits = preg_replace('/\D+/', '', $hospitalPhone);
if (strlen($hospitalPhoneDigits) > 10) {
    $hospitalPhoneDigits = substr($hospitalPhoneDigits, -10);
}

if (strlen($hospitalPhoneDigits) !== 10) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Hospital phone number must be exactly 10 digits.']);
    exit;
}

$hospitalPhone = '+91' . $hospitalPhoneDigits;

if ($billAmount === '') {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Bill amount is required.']);
    exit;
}

$uploadDirRelative = 'uploads/PatientFacilities/';
$uploadDirAbsolute = __DIR__ . DIRECTORY_SEPARATOR . $uploadDirRelative;

if (!is_dir($uploadDirAbsolute) && !mkdir($uploadDirAbsolute, 0777, true) && !is_dir($uploadDirAbsolute)) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Unable to create upload directory.']);
    exit;
}

$baseURL = ((
        !empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off'
    ) || $_SERVER['SERVER_PORT'] == 443 ? 'https' : 'http') . '://' . $_SERVER['HTTP_HOST'] . rtrim(dirname($_SERVER['SCRIPT_NAME']), '/') . '/';

$fileFields = [
    'patientImage' => 'patientImage',
    'hospitalBillPhoto' => 'hospitalBillPhoto',
    'upiScannerPhoto' => 'upiScannerPhoto',
    'adminPaymentScreenshot' => 'adminPaymentScreenshot',
];

$filePaths = [
    'patientImage' => null,
    'hospitalBillPhoto' => null,
    'upiScannerPhoto' => null,
    'adminPaymentScreenshot' => null,
];

$allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'application/pdf'];

foreach ($fileFields as $inputName => $dbField) {
    if (isset($_FILES[$inputName]) && $_FILES[$inputName]['error'] === UPLOAD_ERR_OK) {
        $file = $_FILES[$inputName];
        $fileType = mime_content_type($file['tmp_name']);

        if (!in_array($fileType, $allowedTypes, true) || $file['size'] > 5242880) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => "Invalid file type or size for $inputName."]);
            exit;
        }

        $fileExtension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        $fileName = uniqid($inputName . '_') . '.' . $fileExtension;
        $targetFileAbsolute = $uploadDirAbsolute . $fileName;
        $targetFileRelative = $uploadDirRelative . $fileName;

        if (!move_uploaded_file($file['tmp_name'], $targetFileAbsolute)) {
            http_response_code(500);
            echo json_encode(['status' => 'error', 'message' => "Failed to upload $inputName."]);
            exit;
        }

        $filePaths[$dbField] = $baseURL . $targetFileRelative;
    }
}

$sql = "UPDATE user_master
        SET patientName = ?,
            billAmount = ?,
            relation = ?,
            patientImage = COALESCE(?, patientImage),
            hospitalName = ?,
            hospitalPhone = ?,
            hospitalBillPhoto = COALESCE(?, hospitalBillPhoto),
            upiScannerPhoto = COALESCE(?, upiScannerPhoto),
            adminPaymentAmount = ?,
            adminPaymentScreenshot = COALESCE(?, adminPaymentScreenshot),
            updated_at = CURRENT_TIMESTAMP
        WHERE user_id = ?";

$stmt = $conn->prepare($sql);
if (!$stmt) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'SQL prepare error: ' . $conn->error]);
    exit;
}

$stmt->bind_param(
    'ssssssssssi',
    $patientName,
    $billAmount,
    $relation,
    $filePaths['patientImage'],
    $hospitalName,
    $hospitalPhone,
    $filePaths['hospitalBillPhoto'],
    $filePaths['upiScannerPhoto'],
    $adminPaymentAmount,
    $filePaths['adminPaymentScreenshot'],
    $user_id
);

if (!$stmt->execute()) {
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Failed to save patient facilities.', 'error' => $stmt->error]);
    $stmt->close();
    $conn->close();
    exit;
}

$userSql = "SELECT user_id, patientImage, billAmount, relation, hospitalName, hospitalPhone, hospitalBillPhoto, upiScannerPhoto, adminPaymentAmount, adminPaymentScreenshot
            FROM user_master WHERE user_id = ? LIMIT 1";
$userStmt = $conn->prepare($userSql);
$userStmt->bind_param('i', $user_id);
$userStmt->execute();
$userDetails = $userStmt->get_result()->fetch_assoc() ?: [];
$userStmt->close();

echo json_encode([
    'status' => 'success',
    'message' => 'Patient facilities saved successfully.',
    'extraDetails' => $userDetails,
]);

$stmt->close();
$conn->close();
