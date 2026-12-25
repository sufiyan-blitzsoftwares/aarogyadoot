<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

try {
    require_once 'db.php';
    if (!isset($conn)) {
        echo json_encode(['status' => 'error', 'message' => 'Database not available']);
        exit;
    }

    $rawInput = file_get_contents("php://input");
    $data = $rawInput ? (json_decode($rawInput, true) ?? []) : [];
    $data = is_array($data) ? $data : [];

    $member_id = isset($data['member_id']) && $data['member_id'] !== '' ? $data['member_id'] : null;
    $userRole = $data['userRole'] ?? '';
    $search = trim($data['search'] ?? '');

    $whereClause = "u.aarogyadootMemberId IS NOT NULL AND TRIM(u.aarogyadootMemberId) != '' AND m.aarogyadootIdNumber IS NOT NULL";

    $filter = $data['filter'] ?? '';

    if ($filter === 'today') {
    $whereClause .= " AND DATE(u.created_at) = CURDATE()";
    }

    if ($userRole !== 'admin' && $member_id !== null) {
        $whereClause .= " AND m.member_id = " . intval($member_id);
    }
    if ($userRole === 'admin' && $member_id !== null) {
        $whereClause .= " AND m.member_id = " . intval($member_id);
    }

   if ($search !== '') {
    $searchEscaped = $conn->real_escape_string($search);

    $whereClause .= " AND (
        u.firstName LIKE '%$searchEscaped%' OR
        u.middleName LIKE '%$searchEscaped%' OR
        u.lastName LIKE '%$searchEscaped%' OR
        CONCAT(u.firstName, ' ', COALESCE(u.middleName, ''), ' ', u.lastName) LIKE '%$searchEscaped%' OR
        
        u.mobileNumber LIKE '%$searchEscaped%' OR
        u.email LIKE '%$searchEscaped%' OR 

        
        u.addressLine1 LIKE '%$searchEscaped%' OR
        u.city LIKE '%$searchEscaped%' OR
        u.state LIKE '%$searchEscaped%' OR

        u.user_id LIKE '%$searchEscaped%' OR
        u.aarogyadootMemberId LIKE '%$searchEscaped%'
    )";
}

    $sql = "SELECT 
                u.user_id,
                u.firstName,
                u.lastName,
                u.mobileNumber,
                u.email,
                u.addressLine1,
                u.city,
                u.state,
                u.created_at,
                u.aarogyadootCardNumber,
                u.aarogyadootMemberId,
                u.mobileNumber as usermbno,
                CONCAT(u.firstName, ' ', COALESCE(u.middleName, ''), ' ', u.lastName) AS userName,
                CONCAT(m.firstName, ' ', COALESCE(m.middleName, ''), ' ', m.lastName) AS memberName,
                m.email as member_email,
                m.mobileNumber as member_mobileNumber,
                COALESCE(u.paymentStatus, 'N/A') AS paymentStatus,
                COALESCE(u.paymentStatus, 'active') AS status
            FROM user_master u
            INNER JOIN member_master m ON u.aarogyadootMemberId = m.aarogyadootIdNumber
            WHERE $whereClause";

    $result = $conn->query($sql);
    $output = [];

    if ($result === false) {
        echo json_encode(['status' => 'error', 'message' => 'Query failed: ' . $conn->error]);
        if (isset($conn)) $conn->close();
        exit;
    }

    while ($row = $result->fetch_assoc()) {
        $output[] = $row;
    }
    echo json_encode(['status' => 'success', 'data' => $output]);
} catch (Exception $e) {
    echo json_encode(['status' => 'error', 'message' => 'Server error: ' . $e->getMessage()]);
}
if (isset($conn)) $conn->close();
