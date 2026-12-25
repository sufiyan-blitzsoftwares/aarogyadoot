<?php

ini_set('display_errors', 1);
error_reporting(E_ALL);

header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

require_once 'db.php';

$data = json_decode(file_get_contents("php://input"), true);
$user_id = $data['user_id'] ?? null;

if (!$user_id) {
    echo json_encode([
        "status" => "error",
        "message" => "User ID missing"
    ]);
    exit;
}

// -----------------------------
// GET USER
// -----------------------------
$checkSql = "SELECT paymentStatus, paymentScreenshot, aarogyadootUserId 
             FROM user_master 
             WHERE user_id=?";

$checkStmt = $conn->prepare($checkSql);
$checkStmt->bind_param("i", $user_id);
$checkStmt->execute();
$result = $checkStmt->get_result();
$user = $result->fetch_assoc();

if (!$user) {
    echo json_encode([
        "status" => "error",
        "message" => "User not found"
    ]);
    exit;
}

// -----------------------------
// CHECK ALREADY APPROVED
// -----------------------------
$existingId = trim($user['aarogyadootUserId'] ?? '');

if (!empty($existingId) && strtolower($existingId) !== 'n/a') {
    echo json_encode([
        "status" => "success",
        "message" => "Already approved",
        "aarogyadootUserId" => $existingId
    ]);
    exit;
}

// -----------------------------
// CHECK SCREENSHOT
// -----------------------------
if (strtolower(trim($user['paymentStatus'] ?? '')) !== 'paid') {
    echo json_encode([
        "status" => "error",
        "message" => "Payment status must be paid before approval"
    ]);
    exit;
}

if (empty($user['paymentScreenshot'])) {
    echo json_encode([
        "status" => "error",
        "message" => "Upload screenshot first"
    ]);
    exit;
}

// -----------------------------
// GENERATE ID
// -----------------------------
$sql = "SELECT aarogyadootUserId 
        FROM user_master 
        WHERE aarogyadootUserId LIKE 'ADUSER%' 
        ORDER BY aarogyadootUserId DESC 
        LIMIT 1";

$result = $conn->query($sql);

$nextId = 1;

if ($result && $row = $result->fetch_assoc()) {
    $num = intval(substr($row['aarogyadootUserId'], 6)); // ADUSER = 6 chars
    $nextId = $num + 1;
}

$newUserId = "ADUSER" . str_pad($nextId, 3, "0", STR_PAD_LEFT);
// -----------------------------
// UPDATE USER
// -----------------------------
$updateSql = "UPDATE user_master 
              SET paymentStatus='Paid',
                  aarogyadootUserId=?
              WHERE user_id=?";

$stmt = $conn->prepare($updateSql);
$stmt->bind_param("si", $newUserId, $user_id);

if ($stmt->execute()) {
    echo json_encode([
        "status" => "success",
        "aarogyadootUserId" => $newUserId,
        "paymentStatus" => "Paid"
    ]);
} else {
    echo json_encode([
        "status" => "error",
        "message" => "Update failed"
    ]);
}

$stmt->close();
$conn->close();