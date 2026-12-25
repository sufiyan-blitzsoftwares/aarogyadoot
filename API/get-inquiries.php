<?php
require_once 'db.php';

$limit = 10;
$page = isset($_GET['page']) && is_numeric($_GET['page']) ? $_GET['page'] : 1;
$offset = ($page - 1) * $limit;


$statusOperator = '!=';
if (isset($_GET['closed'])) {
    $statusOperator = '=';
}
$userFilter = isset($_GET['user_id']) && is_numeric($_GET['user_id']) ? $_GET['user_id'] : null;
$vendorFilter = isset($_GET['vendor_id']) && is_numeric($_GET['vendor_id']) ? $_GET['vendor_id'] : null;

$typeFilter = isset($_GET['type']) && $_GET['type'] ? $_GET['type'] : null;

$whereClauses = [];
if ($userFilter !== null) {
    $whereClauses[] = "a.user_id = ?";
}
if ($vendorFilter !== null) {
    $whereClauses[] = "a.vendor_id = ?";
}
if ($typeFilter !== null) {
    $whereClauses[] = "v.vendorType = ?";
}

$whereSql = count($whereClauses) > 0 ? "WHERE a.status $statusOperator 'Close' AND " . implode(" AND ", $whereClauses) : "";

// Main SQL query
$sql = "
    SELECT 
        a.*, 
        u.firstName AS userFirstName, 
        u.lastName AS userLastName, 
        u.mobileNumber AS userMobile, 
        v.vendorFirmName as vendorName, 
        v.vendor_id,
        a.details, 
        a.appointment_date, 
        a.status
    FROM 
        vendor_service_appointment_master a
    INNER JOIN 
        user_master u ON a.user_id = u.user_id
    INNER JOIN 
        vendor_master v ON a.vendor_id = v.vendor_id
    $whereSql
    ORDER BY 
        a.vendor_service_appointment_id DESC 
    LIMIT ? OFFSET ?";
$stmt = $conn->prepare($sql);

// Bind dynamic parameters
$params = [];
if ($userFilter !== null) {
    $params[] = $userFilter;
}
if ($vendorFilter !== null) {
    $params[] = $vendorFilter;
}
if ($typeFilter !== null) {
    $params[] = "$typeFilter";
}
$params[] = $limit;
$params[] = $offset;

// Dynamically bind parameters
$paramTypes = str_repeat("s", count($params));
$stmt->bind_param($paramTypes, ...$params);

$stmt->execute();
$result = $stmt->get_result();

$appointments = [];
while ($row = $result->fetch_assoc()) {
    $appointments[] = $row;
}

// Total count for pagination with filters
$countSql = "SELECT COUNT(*) AS total FROM vendor_service_appointment_master a
    INNER JOIN user_master u ON a.user_id = u.user_id
    INNER JOIN vendor_master v ON a.vendor_id = v.vendor_id
    $whereSql";

$countStmt = $conn->prepare($countSql);
if (count($whereClauses) > 0) {
    $countStmt->bind_param(
        substr($paramTypes, 0, -2),
        ...array_slice($params, 0, count($params) - 2)
    );
}
$countStmt->execute();
$countResult = $countStmt->get_result();
$total = $countResult->fetch_assoc()['total'];

$response = [
    'appointments' => $appointments,
    'total_pages' => ceil($total / $limit),
    'current_page' => $page,
];

header('Content-Type: application/json');
echo json_encode($response);
