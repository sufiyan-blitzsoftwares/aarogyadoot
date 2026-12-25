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

$vendor_id = isset($data['vendor_id']) ? (int) $data['vendor_id'] : null;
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

// ✅ Handle Profile Picture Upload
$profilePicture = null;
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

if (!preg_match('/^[0-9]{10}$/', $mobileNumber)) {
    echo json_encode(['status' => 'error', 'message' => 'Invalid mobile number format.']);
    exit;
}

if ($vendor_id) {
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

    $sql_vendor_update = "UPDATE vendor_master SET 
                            vendorType = ?, vendorName = ?, vendorFirmName = ?, mobileNumber = ?, 
                            addressLine1 = ?, addressLine2 = ?, taluka = ?, district = ?, pinCode = ?, city = ?, 
                            state = ?, discount = ?, openingTime = ?, closingTime = ?";
    
    $params = [
        $vendorType,
        $vendorName,
        $vendorFirmName,
        $mobileNumber,
        $addressLine1,
        $addressLine2,
        $taluka,
        $district,
        $pinCode,
        $city,
        $state,
        $discount,
        $openingTime,
        $closingTime
    ];
    $types = "ssssssssssssss";

    if ($profilePicture) {
        $sql_vendor_update .= ", profilePicture = ?";
        $params[] = $profilePicture;
        $types .= "s";
    }

    $sql_vendor_update .= " WHERE vendor_id = ?";
    $params[] = $vendor_id;
    $types .= "i";

    $stmt = $conn->prepare($sql_vendor_update);
    $stmt->bind_param($types, ...$params);

    if ($stmt->execute()) {

        $response = [
            'status' => "success",
            'message' => "Vendor updated successfully.",
            'vendor_id' => $vendor_id,
        ];

        $vendorSql = "SELECT * FROM vendor_master WHERE vendor_id = ?";
        $vendorStmt = $conn->prepare($vendorSql);
        $vendorStmt->bind_param("i", $vendor_id);
        $vendorStmt->execute();
        $vendorResult = $vendorStmt->get_result();

        if ($vendorResult->num_rows > 0) {
            $vendorDetails = $vendorResult->fetch_assoc();
            $response['extraDetails'] = $vendorDetails;
        } else {
            $response['message'] = 'Vendor details not found.';
        }

        echo json_encode($response);
    } else {
        echo json_encode(['status' => 'error', 'message' => 'Error updating vendor information.']);
    }
    $stmt->close();
} else {
    echo json_encode(['status' => 'error', 'message' => 'Vendor ID missing.']);
}
$conn->close();