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

$limit = 10;
$page = isset($_GET['page']) && is_numeric($_GET['page']) ? $_GET['page'] : 1;
$offset = ($page - 1) * $limit;

$searchString = isset($_GET['searchString']) ? '%' . $_GET['searchString'] . '%' : '';
$searchColumns = [
    'v.vendor_id',
    'v.aarogyadootVendorId',
    'v.vendorType',
    'v.vendorName',
    'v.vendorFirmName',
    'v.mobileNumber',
    'v.addressLine1',
    'v.addressLine2',
    'v.taluka',
    'v.district',
    'v.pinCode',
    'v.city',
    'v.state',
    'v.discount',
    'v.openingTime',
    'v.closingTime',
    'v.login_id',
    'v.added_at',
    'v.updated_at',
    'v.profilePicture'
];

// Build the dynamic WHERE clause
$searchQueryParts = [];
foreach ($searchColumns as $column) {
    $searchQueryParts[] = "$column LIKE ?";
}
$searchQuery = implode(' OR ', $searchQueryParts);
if (empty($searchString)) {
    $searchQuery = '1 = 1'; // Default condition if no searchString is provided
}

$sql = "SELECT v.*, l.password 
    FROM vendor_master v 
    INNER JOIN login_master l ON l.login_id = v.login_id 
    WHERE $searchQuery 
    ORDER BY v.added_at DESC 
    LIMIT ? OFFSET ?";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    die("SQL prepare failed: " . $conn->error);
}

if (empty($searchString)) {
    $stmt->bind_param('ii', $limit, $offset);
} else {
    $types = str_repeat('s', count($searchColumns)) . 'ii';
    $params = array_fill(0, count($searchColumns), $searchString);
    $params[] = $limit;
    $params[] = $offset;
    $stmt->bind_param($types, ...$params);
}
$stmt->execute();
$result = $stmt->get_result();

$vendors = [];
while ($row = $result->fetch_assoc()) {
    $vendors[] = $row;
}

// Count total records
$countSql = "SELECT COUNT(*) AS total FROM vendor_master v WHERE $searchQuery";
$countStmt = $conn->prepare($countSql);
if (!$countStmt) {
    die("SQL prepare failed: " . $conn->error);
}
if (!empty($searchString)) {
    $countStmt->bind_param(
        str_repeat('s', count($searchColumns)),
        ...array_fill(0, count($searchColumns), $searchString)
    );
}
$countStmt->execute();
$countResult = $countStmt->get_result();
$total = $countResult->fetch_assoc()['total'];

$response = [
    'vendors' => $vendors,
    'total_count' => $total,
    'total_pages' => ceil($total / $limit),
    'current_page' => $page
];

echo json_encode($response);

$stmt->close();
$countStmt->close();
$conn->close();