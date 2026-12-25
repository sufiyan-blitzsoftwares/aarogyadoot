<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit(0);
}

require_once 'db.php';

$data = json_decode(file_get_contents("php://input"), true) ?: [];
$formData = isset($data['formData']) && is_array($data['formData']) ? $data['formData'] : [];

$vendor_id = isset($data['vendor_id']) ? (int) $data['vendor_id'] : 0;
$user_id = isset($formData['appointmentUserId']) ? (int) $formData['appointmentUserId'] : 0;
$family_member_id = isset($formData['family_member_id']) ? (int) $formData['family_member_id'] : (isset($data['family_member_id']) ? (int) $data['family_member_id'] : 0);
$details = trim((string) ($formData['appointmentDetails'] ?? $data['details'] ?? ''));
$appointment_patient_name = trim((string) ($formData['appointmentPatientName'] ?? $data['patient_name'] ?? ''));
$appointment_relation = trim((string) ($formData['appointmentRelation'] ?? $data['relation'] ?? ''));
$appointment_date_input = trim((string) ($formData['appointmentDate'] ?? $data['appointment_date'] ?? ''));
$appointment_time = trim((string) ($formData['appointmentTime'] ?? $data['appointment_time'] ?? ''));
$appointment_notes = trim((string) ($formData['appointmentNotes'] ?? $data['appointment_notes'] ?? ''));
$appointment_status = trim((string) ($formData['appointmentStatus'] ?? $data['status'] ?? 'Pending'));
if ($appointment_relation === '') {
    $appointment_relation = 'Self';
}

$allowed_statuses = ['Pending', 'Confirmed', 'Cancelled', 'Close'];
if (!in_array($appointment_status, $allowed_statuses, true)) {
    $appointment_status = 'Pending';
}

if ($vendor_id <= 0 || $user_id <= 0 || $appointment_date_input === '') {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Vendor, user, and appointment date are required.']);
    exit;
}

$family_member_name = '';
$family_member_relation = '';
if ($appointment_relation !== 'Self') {
    // 1. Check if the family member's name already exists in user_master
    $userMasterSql = "SELECT fatherName, motherName, wifeName, brotherDetails, sisterDetails, childDetails, grandFatherName, grandMotherName
                      FROM user_master WHERE user_id = ? LIMIT 1";
    $userMasterStmt = $conn->prepare($userMasterSql);
    if ($userMasterStmt) {
        $userMasterStmt->bind_param("i", $user_id);
        $userMasterStmt->execute();
        $userMasterRow = $userMasterStmt->get_result()->fetch_assoc() ?: [];
        $userMasterStmt->close();

        $relLower = strtolower($appointment_relation);
        if ($relLower === 'father') $family_member_name = $userMasterRow['fatherName'] ?? '';
        else if ($relLower === 'mother') $family_member_name = $userMasterRow['motherName'] ?? '';
        else if ($relLower === 'wife' || $relLower === 'spouse' || $relLower === 'husband') $family_member_name = $userMasterRow['wifeName'] ?? '';
        else if ($relLower === 'son') $family_member_name = $userMasterRow['childDetails'] ?? '';
        else if ($relLower === 'daughter') $family_member_name = $userMasterRow['childDetails'] ?? '';
        else if ($relLower === 'brother') $family_member_name = $userMasterRow['brotherDetails'] ?? '';
        else if ($relLower === 'sister') $family_member_name = $userMasterRow['sisterDetails'] ?? '';
        else if ($relLower === 'grandfather') $family_member_name = $userMasterRow['grandFatherName'] ?? '';
        else if ($relLower === 'grandmother') $family_member_name = $userMasterRow['grandMotherName'] ?? '';
    }

    // 2. If the name was not found in the DB, and a name was provided in the form, update user_master
    if (empty($family_member_name) && !empty($appointment_patient_name)) {
        $relation_to_column = [
            'father' => 'fatherName',
            'mother' => 'motherName',
            'wife' => 'wifeName',
            'spouse' => 'wifeName',
            'husband' => 'wifeName',
            'brother' => 'brotherDetails',
            'sister' => 'sisterDetails',
            'son' => 'childDetails',
            'daughter' => 'childDetails',
            'grandfather' => 'grandFatherName',
            'grandmother' => 'grandMotherName'
        ];

        $relLower = strtolower($appointment_relation);
        if (isset($relation_to_column[$relLower])) {
            $column_to_update = $relation_to_column[$relLower];
            
            $update_sql = "UPDATE user_master SET {$column_to_update} = ? WHERE user_id = ?";
            $update_stmt = $conn->prepare($update_sql);
            if ($update_stmt) {
                $update_stmt->bind_param("si", $appointment_patient_name, $user_id);
                $update_stmt->execute();
                $update_stmt->close();
            }
        }
        // Use the name from the form for the appointment
        $family_member_name = $appointment_patient_name;
    }
    
    // 3. Finalize patient name and relation for the appointment record
    if (!empty($family_member_name)) {
        $appointment_patient_name = $family_member_name;
        $family_member_relation = $appointment_relation;
    }

    // 4. Validation: If no name could be determined (neither in DB nor in form), and relation is not 'Other', block.
    if (empty($appointment_patient_name) && strtolower($appointment_relation) !== 'other') {
        http_response_code(400);
        echo json_encode([
            'status' => 'error',
            'message' => 'Patient name is required for the selected relation.',
        ]);
        exit;
    }

    $appointment_relation = $family_member_relation ?: $appointment_relation;
}

// Always fetch Aarogyadoot User ID from user_master using user_id
$user_lookup_sql = "SELECT aarogyadootUserId, firstName, lastName FROM user_master WHERE user_id = ? LIMIT 1";
$user_lookup_stmt = $conn->prepare($user_lookup_sql);
$user_lookup_stmt->bind_param("i", $user_id);
$user_lookup_stmt->execute();
$user_row = $user_lookup_stmt->get_result()->fetch_assoc();
$user_lookup_stmt->close();

$appointment_aarogyadoot_user_id = trim((string)($user_row['aarogyadootUserId'] ?? ''));
if ($appointment_patient_name === '') {
    $appointment_patient_name = trim((string)(($user_row['firstName'] ?? '') . ' ' . ($user_row['lastName'] ?? '')));
}

if ($appointment_aarogyadoot_user_id === '' || strtolower($appointment_aarogyadoot_user_id) === 'n/a') {
    $appointment_aarogyadoot_user_id = 'N/A';
}

try {
    $appointment_date = (new DateTime($appointment_date_input))->format('Y-m-d');
} catch (Exception $e) {
    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Invalid appointment date format.']);
    exit;
}

$final_details = $details;
if ($final_details === '') {
    $final_details = 'General Checkup';
}

if ($appointment_time !== '') {
    if (preg_match('/\|\s*Time:\s*[^|]+/', $final_details)) {
        $final_details = preg_replace('/\|\s*Time:\s*[^|]+/', " | Time: {$appointment_time}", $final_details);
    } else {
        $final_details = trim($final_details) === ''
            ? "Time: {$appointment_time}"
            : "{$final_details} | Time: {$appointment_time}";
    }
}

// Insert with new columns when available (backward compatible if DB migration is pending)
$columns_sql = "SELECT COLUMN_NAME
                FROM information_schema.COLUMNS
                WHERE TABLE_SCHEMA = DATABASE()
                  AND TABLE_NAME = 'vendor_service_appointment_master'";
$columns_result = $conn->query($columns_sql);
$existing_columns = [];
if ($columns_result) {
    while ($col = $columns_result->fetch_assoc()) {
        $existing_columns[$col['COLUMN_NAME']] = true;
    }
}

$has_patient_name_col = isset($existing_columns['patient_name']);
$has_relation_col = isset($existing_columns['relation']);
$has_aarogyadoot_user_id_col = isset($existing_columns['aarogyadootUserId']);

if ($has_patient_name_col && $has_relation_col && $has_aarogyadoot_user_id_col) {
    $sql = "INSERT INTO vendor_service_appointment_master (
                vendor_id, user_id, patient_name, relation, aarogyadootUserId, details, appointment_date, status, added_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param(
        "iissssss",
        $vendor_id,
        $user_id,
        $appointment_patient_name,
        $appointment_relation,
        $appointment_aarogyadoot_user_id,
        $final_details,
        $appointment_date,
        $appointment_status
    );
} else {
    $sql = "INSERT INTO vendor_service_appointment_master (
                vendor_id, user_id, details, appointment_date, status, added_at
            ) VALUES (?, ?, ?, ?, ?, NOW())";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("iisss", $vendor_id, $user_id, $final_details, $appointment_date, $appointment_status);
}

try {
    $stmt->execute();
    echo json_encode([
        'status' => 'success',
        'message' => 'Appointment created successfully.',
        'appointment_id' => $conn->insert_id,
        'aarogyadootUserId' => $appointment_aarogyadoot_user_id,
    ]);
} catch (mysqli_sql_exception $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => 'Failed to create appointment.',
        'error' => $e->getMessage(),
    ]);
}

$stmt->close();
$conn->close();
