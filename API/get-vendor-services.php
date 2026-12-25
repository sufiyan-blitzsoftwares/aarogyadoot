<?php
require_once 'db.php';
$data = json_decode(file_get_contents("php://input"), true);

$type = isset($data['type']) ? $data['type'] : null;
$limit = 10;
$page = isset($data['page']) && is_numeric($data['page']) ? $data['page'] : 1;
$offset = ($page - 1) * $limit;

$user_id = isset($data['user_id']) && is_numeric($data['user_id']) ? $data['user_id'] : 0;
$selectedTaluka = isset($data['selectedTaluka']['value']) ? $data['selectedTaluka']['value'] : null;
$selectedDistrict = isset($data['selectedDistrict']['value']) ? $data['selectedDistrict']['value'] : null;
$selectedCity = isset($data['selectedCity']['value']) ? $data['selectedCity']['value'] : null;

$userCon = '';
if ($user_id > 0) {
    $userCon = ' AND user_id = ' . $user_id;
}

// Build dynamic query conditions for filters
$filterConditions = [];
$filterParams = [];
$filterTypes = "";

if ($type) {
    $filterConditions[] = "vm.vendorType = ?";
    $filterParams[] = $type;
    $filterTypes .= "s";
}
if ($selectedTaluka) {
    $filterConditions[] = "vm.taluka = ?";
    $filterParams[] = $selectedTaluka;
    $filterTypes .= "s";
}
if ($selectedDistrict) {
    $filterConditions[] = "vm.district = ?";
    $filterParams[] = $selectedDistrict;
    $filterTypes .= "s";
}
if ($selectedCity) {
    $filterConditions[] = "vm.city = ?";
    $filterParams[] = $selectedCity;
    $filterTypes .= "s";
}

// Combine the conditions into the main query
$filterQuery = implode(" AND ", $filterConditions);

$sql = "SELECT 
    vm.*, 
    (SELECT COUNT(*) FROM vendor_service_appointment_master WHERE status != 'Close' AND vendor_id = vm.vendor_id $userCon) AS appointmentCount 
FROM vendor_master vm 
WHERE 1 = 1";

if (!empty($filterQuery)) {
    $sql .= " AND " . $filterQuery;
}

$sql .= " ORDER BY vm.added_at DESC LIMIT ? OFFSET ?";
$filterParams[] = $limit;
$filterParams[] = $offset;
$filterTypes .= "ii";

$stmt = $conn->prepare($sql);

if (!$stmt) {
    die("SQL prepare error: " . $conn->error);
}

// Bind parameters dynamically
$stmt->bind_param($filterTypes, ...$filterParams);

$stmt->execute();
$result = $stmt->get_result();

$vendors = [];
while ($row = $result->fetch_assoc()) {
    $vendors[] = $row;
}

// Get total count for pagination
// Get total count for pagination
$countSql = "SELECT COUNT(*) AS total 
             FROM vendor_master vm 
             WHERE 1 = 1";

if (!empty($filterQuery)) {
    $countSql .= " AND " . $filterQuery;
}

// Prepare separate filter parameters for the count query
$countFilterParams = array_slice($filterParams, 0, -2); // Remove last two elements (LIMIT and OFFSET)
$countFilterTypes = substr($filterTypes, 0, -2); // Exclude "ii" for LIMIT and OFFSET
$countStmt = $conn->prepare($countSql);
if (!$countStmt) {
    die("SQL prepare error: " . $conn->error);
}

// Bind parameters for the count query
$countStmt->bind_param($countFilterTypes, ...$countFilterParams);
$countStmt->execute();
$countResult = $countStmt->get_result();

$total = $countResult->fetch_assoc()['total'];

// Prepare the response
$response = [
    'vendors' => $vendors,
    'total_pages' => ceil($total / $limit),
    'current_page' => $page
];

echo json_encode($response);

// Close statements and connections
$stmt->close();
$countStmt->close();
$conn->close();
