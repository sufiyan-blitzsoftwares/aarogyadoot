<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  http_response_code(200);
  exit();
}

try {
  require_once 'db.php';

  $rawInput = file_get_contents("php://input");
  $data = $rawInput ? (json_decode($rawInput, true) ?? []) : [];
  $data = is_array($data) ? $data : [];

  $member_id = isset($data['member_id']) && $data['member_id'] !== '' ? intval($data['member_id']) : null;
  // Allow easy curl testing via ?member_id=123
  if ($member_id === null && isset($_GET['member_id']) && $_GET['member_id'] !== '') {
    $member_id = intval($_GET['member_id']);
  }

  if ($member_id === null) {
    echo json_encode([
      'status' => 'error',
      'message' => 'member_id is required',
    ]);
    exit();
  }

  // Pull TC profile from member_master
  $sql = "SELECT 
            member_id,
            aarogyadootIdNumber,
            firstName,
            middleName,
            lastName,
            designation,
            taluka,
            district,
            mobileNumber,
            email,
            added_at
          FROM member_master
          WHERE member_id = ?
          LIMIT 1";

  $stmt = $conn->prepare($sql);
  if (!$stmt) {
    echo json_encode(['status' => 'error', 'message' => 'Prepare failed: ' . $conn->error]);
    exit();
  }

  $stmt->bind_param("i", $member_id);
  $stmt->execute();
  $result = $stmt->get_result();

  if (!$result || $result->num_rows === 0) {
    echo json_encode(['status' => 'error', 'message' => 'TC profile not found for this member_id']);
    $stmt->close();
    exit();
  }

  $row = $result->fetch_assoc();

  $first = trim((string)($row['firstName'] ?? ''));
  $middle = trim((string)($row['middleName'] ?? ''));
  $last = trim((string)($row['lastName'] ?? ''));
  $name = trim($first . ($middle ? (' ' . $middle) : '') . ($last ? (' ' . $last) : ''));

  if ($name === '') {
    $name = trim(($row['firstName'] ?? '') . ' ' . ($row['lastName'] ?? ''));
  }

  $designationKey = strtolower(trim((string)($row['designation'] ?? '')));
  $designationMap = [
    'cmd' => 'Chief Managing Director',
    'md' => 'Managing Director',
    'tl' => 'Team Leader',
    'tc' => 'Taluka Coordinator',
    'dc' => 'District Coordinator',
    'am' => 'Area Manager',
    'aarogyadoot' => 'AarogyaDoot Member',
  ];
  $designationName = $designationMap[$designationKey] ?? ($row['designation'] ?? '');

  $tc = [
    'id' => ($row['aarogyadootIdNumber'] ?? null) ?: ('TC' . $member_id),
    'name' => $name,
    'designation' => $designationName,
    'taluka' => $row['taluka'] ?? null,
    'district' => $row['district'] ?? null,
    'phone' => $row['mobileNumber'] ?? null,
    'email' => $row['email'] ?? null,
  ];

  echo json_encode([
    'status' => 'success',
    'tc' => $tc,
    // Helpful for front-end verification
    'raw' => $row,
  ]);

  $stmt->close();
} catch (Throwable $e) {
  echo json_encode(['status' => 'error', 'message' => 'Server error: ' . $e->getMessage()]);
}

