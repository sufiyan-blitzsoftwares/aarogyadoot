<?php
// require_once 'db.php';

// $limit = 10;
// $page = isset($_GET['page']) && is_numeric($_GET['page']) ? $_GET['page'] : 1;
// $offset = ($page - 1) * $limit;

// $searchString = isset($_GET['searchString']) ? '%' . $_GET['searchString'] . '%' : '';

// // Columns you want to search in
// $searchColumns = ['state', 'cmd', 'md', 'am', 'dc', 'tl', 'tc'];

// // Build WHERE clause
// $searchQuery = '';
// $params = [];
// $types = '';

// if (!empty($searchString)) {
//     $searchParts = [];
//     foreach ($searchColumns as $col) {
//         $searchParts[] = "$col LIKE ?";
//         $params[] = $searchString;
//         $types .= 's';
//     }
//     $searchQuery = 'WHERE ' . implode(' OR ', $searchParts);
// }

// // Main data query
// $sql = "SELECT * FROM manage_members 
//         $searchQuery 
//         ORDER BY id DESC 
//         LIMIT ? OFFSET ?";

// $params[] = $limit;
// $params[] = $offset;
// $types .= 'ii';

// $stmt = $conn->prepare($sql);
// if (!$stmt) {
//     die("Prepare failed: " . $conn->error);
// }

// $stmt->bind_param($types, ...$params);
// $stmt->execute();
// $result = $stmt->get_result();

// $members = [];
// while ($row = $result->fetch_assoc()) {
//     $members[] = $row;
// }

// // Count total matching records
// $countSql = "SELECT COUNT(*) AS total FROM manage_members $searchQuery";
// $countStmt = $conn->prepare($countSql);
// if (!$countStmt) {
//     die("Count prepare failed: " . $conn->error);
// }

// if (!empty($searchString)) {
//     $countStmt->bind_param(substr($types, 0, -2), ...array_slice($params, 0, -2));
// }

// $countStmt->execute();
// $countResult = $countStmt->get_result();
// $total = $countResult->fetch_assoc()['total'];

// $response = [
//     'members' => $members,
//     'total_count' => $total,
//     'total_pages' => ceil($total / $limit),
//     'current_page' => $page
// ];

// echo json_encode($response);

// $stmt->close();
// $countStmt->close();
// $conn->close();


// header("Access-Control-Allow-Origin: *"); // For development use only
// header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
// header("Access-Control-Allow-Headers: Content-Type");

// // Optional for preflight requests
// if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
//     http_response_code(204);
//     exit;
// }

// require_once 'db.php';

// header('Content-Type: application/json'); // Tell browser it's JSON

// $limit = 10;
// $page = isset($_GET['page']) && is_numeric($_GET['page']) ? (int)$_GET['page'] : 1;
// $offset = ($page - 1) * $limit;

// $searchString = isset($_GET['searchString']) ? '%' . $_GET['searchString'] . '%' : '';
// $table = isset($_GET['table']) && $_GET['table'] === 'manage_members' ? 'manage_members' : 'member_master';

// // Set search columns and ordering field based on table
// if ($table === 'manage_members') {
//     $searchColumns = ['state', 'cmd', 'md', 'am', 'dc', 'tl', 'tc', 'pincode'];
//     $orderColumn = 'id';
// } else {
//     $searchColumns = ['firstName','lastName', 'mobileNumber', 'email', 'district', 'state'];
//     $orderColumn = 'member_id';
// }

// // Build search query
// $searchQuery = '';
// $params = [];
// $types = '';

// if (!empty($searchString)) {
//     $searchParts = [];
//     foreach ($searchColumns as $col) {
//         $searchParts[] = "$col LIKE ?";
//         $params[] = $searchString;
//         $types .= 's';
//     }
//     $searchQuery = 'WHERE ' . implode(' OR ', $searchParts);
// }

// // Prepare main query
// $sql = "SELECT * FROM $table 
//         $searchQuery 
//         ORDER BY $orderColumn DESC 
//         LIMIT ? OFFSET ?";

// $params[] = $limit;
// $params[] = $offset;
// $types .= 'ii';

// $stmt = $conn->prepare($sql);
// if (!$stmt) {
//     http_response_code(500);
//     echo json_encode(["error" => "Prepare failed: " . $conn->error]);
//     exit;
// }

// $stmt->bind_param($types, ...$params);
// $stmt->execute();
// $result = $stmt->get_result();

// $data = [];
// while ($row = $result->fetch_assoc()) {
//     $data[] = $row;
// }
// $stmt->close();

// // Count query
// $countSql = "SELECT COUNT(*) AS total FROM $table $searchQuery";
// $countStmt = $conn->prepare($countSql);
// if (!$countStmt) {
//     http_response_code(500);
//     echo json_encode(["error" => "Count prepare failed: " . $conn->error]);
//     exit;
// }

// if (!empty($searchString)) {
//     $countStmt->bind_param(substr($types, 0, -2), ...array_slice($params, 0, -2));
// }
// $countStmt->execute();
// $countResult = $countStmt->get_result();
// $total = $countResult->fetch_assoc()['total'];
// $countStmt->close();

// $response = [
//     'members' => $data,
//     'total_count' => $total,
//     'total_pages' => ceil($total / $limit),
//     'current_page' => $page
// ];

// echo json_encode($response);
// $conn->close();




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

// If mode is getDesignations, return unique designations
// if (isset($_GET['mode']) && $_GET['mode'] === 'getDesignations') {
//     $sql = "SELECT cmd, md, am, dc, tl, tc FROM manage_members";
//     $result = $conn->query($sql);

//     $designations = [];

//     if ($result) {
//         while ($row = $result->fetch_assoc()) {
//             foreach (['cmd', 'md', 'am', 'dc', 'tl', 'tc'] as $key) {
//                 if (!empty($row[$key]) && !in_array($row[$key], $designations)) {
//                     $designations[] = $row[$key];
//                 }
//             }
//         }
//         echo json_encode($designations);
//     } else {
//         echo json_encode(['error' => 'Failed to fetch designations']);
//     }

//     $conn->close();
//     exit;
// }

// if (isset($_GET['mode']) && $_GET['mode'] === 'getDesignations') {
//     $sql = "SHOW COLUMNS FROM manage_members";
//     $result = $conn->query($sql);

//     $designationColumns = [];

//     if ($result) {
//         while ($row = $result->fetch_assoc()) {
//             $colName = $row['Field'];
//             if (in_array($colName, ['cmd', 'md', 'am', 'dc', 'tl', 'tc','Aarogyadoot'])) {
//                 $designationColumns[] = $colName;
//             }
//         }
//         echo json_encode($designationColumns);
//     } else {
//         echo json_encode(['error' => 'Could not fetch columns']);
//     }

//     $conn->close();
//     exit;
// }


// // Otherwise, continue with normal member/member_manage listing
// $limit = 10;
// $page = isset($_GET['page']) && is_numeric($_GET['page']) ? (int)$_GET['page'] : 1;
// $offset = ($page - 1) * $limit;

// $searchString = isset($_GET['searchString']) ? '%' . $_GET['searchString'] . '%' : '';
// $table = isset($_GET['table']) && $_GET['table'] === 'manage_members' ? 'manage_members' : 'member_master';

// if ($table === 'manage_members') {
//     $searchColumns = ['state', 'cmd', 'md', 'am', 'dc', 'tl', 'tc', 'Aarogyadoot'];
//     $orderColumn = 'id';
// } else {
//     $searchColumns = ['firstName','lastName', 'mobileNumber', 'email', 'district', 'state'];
//     $orderColumn = 'member_id';
// }

// // Build search query
// $searchQuery = '';
// $params = [];
// $types = '';

// if (!empty($searchString)) {
//     $searchParts = [];
//     foreach ($searchColumns as $col) {
//         $searchParts[] = "$col LIKE ?";
//         $params[] = $searchString;
//         $types .= 's';
//     }
//     $searchQuery = 'WHERE ' . implode(' OR ', $searchParts);
// }

// // Main query
// $sql = "SELECT * FROM $table 
//         $searchQuery 
//         ORDER BY $orderColumn DESC 
//         LIMIT ? OFFSET ?";

// $params[] = $limit;
// $params[] = $offset;
// $types .= 'ii';

// $stmt = $conn->prepare($sql);
// if (!$stmt) {
//     http_response_code(500);
//     echo json_encode(["error" => "Prepare failed: " . $conn->error]);
//     exit;
// }

// $stmt->bind_param($types, ...$params);
// $stmt->execute();
// $result = $stmt->get_result();

// $data = [];
// while ($row = $result->fetch_assoc()) {
//     $data[] = $row;
// }
// $stmt->close();

// // Count query
// $countSql = "SELECT COUNT(*) AS total FROM $table $searchQuery";
// $countStmt = $conn->prepare($countSql);
// if (!$countStmt) {
//     http_response_code(500);
//     echo json_encode(["error" => "Count prepare failed: " . $conn->error]);
//     exit;
// }

// if (!empty($searchString)) {
//     $countStmt->bind_param(substr($types, 0, -2), ...array_slice($params, 0, -2));
// }
// $countStmt->execute();
// $countResult = $countStmt->get_result();
// $total = $countResult->fetch_assoc()['total'];
// $countStmt->close();

// $response = [
//     'members' => $data,
//     'total_count' => $total,
//     'total_pages' => ceil($total / $limit),
//     'current_page' => $page
// ];

// echo json_encode($response);
// $conn->close();


require_once 'db.php';
header('Content-Type: application/json');

// Handle mode=getDesignations
if (isset($_GET['mode']) && $_GET['mode'] === 'getDesignations') {
    $sql = "SHOW COLUMNS FROM manage_members";
    $result = $conn->query($sql);

    $designationColumns = [];

    if ($result) {
        while ($row = $result->fetch_assoc()) {
            $colName = $row['Field'];
            if (in_array($colName, ['cmd', 'md', 'am', 'dc', 'tl', 'tc', 'Aarogyadoot'])) {
                $designationColumns[] = $colName;
            }
        }
        echo json_encode($designationColumns);
    } else {
        echo json_encode(['error' => 'Could not fetch columns']);
    }

    $conn->close();
    exit;
}

if (isset($_GET['mode']) && $_GET['mode'] === 'getReportingMembers') {
    $designation = strtolower(trim((string)($_GET['designation'] ?? '')));
    $pinCode = trim((string)($_GET['pinCode'] ?? ''));
    $taluka = strtolower(trim((string)($_GET['taluka'] ?? '')));
    $district = strtolower(trim((string)($_GET['district'] ?? '')));

    if ($designation === '') {
        echo json_encode(['members' => []]);
        $conn->close();
        exit;
    }

    $sql = "SELECT member_id, firstName, lastName, designation, pinCode, taluka, district
            FROM member_master
            WHERE LOWER(TRIM(designation)) = ?";
    $params = [$designation];
    $types = "s";

    if ($designation === 'tc' && $taluka !== '') {
        $sql .= " AND LOWER(TRIM(taluka)) = ?";
        $params[] = $taluka;
        $types .= "s";
    } elseif ($designation === 'dc' && $district !== '') {
        $sql .= " AND LOWER(TRIM(district)) = ?";
        $params[] = $district;
        $types .= "s";
    } elseif ($pinCode !== '') {
        $sql .= " AND TRIM(pinCode) = ?";
        $params[] = $pinCode;
        $types .= "s";
    }

    $sql .= " ORDER BY firstName ASC, lastName ASC, member_id DESC";

    $stmt = $conn->prepare($sql);
    if (!$stmt) {
        http_response_code(500);
        echo json_encode(["error" => "Prepare failed: " . $conn->error]);
        $conn->close();
        exit;
    }

    $stmt->bind_param($types, ...$params);
    $stmt->execute();
    $result = $stmt->get_result();

    $data = [];
    while ($row = $result->fetch_assoc()) {
        $data[] = $row;
    }
    $stmt->close();

    echo json_encode(['members' => $data]);
    $conn->close();
    exit;
}

// =============================
// Paginated Member/Manage Logic
// =============================
$limit = isset($_GET['limit']) && is_numeric($_GET['limit']) ? max(1, (int)$_GET['limit']) : 10;
$page = isset($_GET['page']) && is_numeric($_GET['page']) ? (int)$_GET['page'] : 1;
$offset = ($page - 1) * $limit;

$searchString = isset($_GET['searchString']) ? '%' . $_GET['searchString'] . '%' : '';
$table = isset($_GET['table']) && $_GET['table'] === 'manage_members' ? 'manage_members' : 'member_master';
$designationFilter = strtolower(trim((string)($_GET['designation'] ?? '')));
$designationAliases = [
    'am' => ['am', 'area manager'],
    'area manager' => ['am', 'area manager'],
    'dc' => ['dc', 'district coordinator'],
    'district coordinator' => ['dc', 'district coordinator'],
    'tc' => ['tc', 'taluka coordinator'],
    'taluka coordinator' => ['tc', 'taluka coordinator'],
    'aarogyadoot' => ['aarogyadoot'],
];
$designationValues = $designationAliases[$designationFilter] ?? ($designationFilter !== '' ? [$designationFilter] : []);

if ($table === 'manage_members') {
    $searchColumns = ['state', 'cmd', 'md', 'am', 'dc', 'tl', 'tc', 'Aarogyadoot'];
    $orderColumn = 'id';
} else {
    $searchColumns = ['m.firstName', 'm.lastName', 'm.mobileNumber', 'm.email', 'm.district', 'm.state', 'm.aarogyadootIdNumber'];
    $orderColumn = 'member_id';
}

// Build WHERE clause if search exists
$searchQuery = '';
$params = [];
$types = '';

if (!empty($_GET['searchString'])) {
    $searchParts = [];
    foreach ($searchColumns as $col) {
        $searchParts[] = "$col LIKE ?";
        $params[] = $searchString;
        $types .= 's';
    }
    $searchQuery = 'WHERE ' . implode(' OR ', $searchParts);
}

if ($table !== 'manage_members' && !empty($designationValues)) {
    $designationPlaceholders = implode(', ', array_fill(0, count($designationValues), '?'));
    $designationCondition = "LOWER(TRIM(m.designation)) IN ($designationPlaceholders)";
    if ($searchQuery === '') {
        $searchQuery = 'WHERE ' . $designationCondition;
    } else {
        $searchQuery .= ' AND ' . $designationCondition;
    }
    foreach ($designationValues as $designationValue) {
        $params[] = $designationValue;
        $types .= 's';
    }
}

// Main query with pagination
if ($table === 'manage_members') {
    $sql = "SELECT * FROM $table
            $searchQuery
            ORDER BY $orderColumn DESC
            LIMIT ? OFFSET ?";
} else {
    $sql = "SELECT m.*, 
                    sup.firstName AS reports_to_firstName,
                    sup.lastName AS reports_to_lastName,
                    sup.designation AS reports_to_designation
            FROM $table m
            LEFT JOIN member_master sup ON sup.member_id = m.reports_to_member_id
            $searchQuery
            ORDER BY m.$orderColumn DESC
            LIMIT ? OFFSET ?";
}

$params[] = $limit;
$params[] = $offset;
$types .= 'ii';

$stmt = $conn->prepare($sql);
if (!$stmt) {
    http_response_code(500);
    echo json_encode(["error" => "Prepare failed: " . $conn->error]);
    exit;
}

$stmt->bind_param($types, ...$params);
$stmt->execute();
$result = $stmt->get_result();

$data = [];
while ($row = $result->fetch_assoc()) {
    $data[] = $row;
}
$stmt->close();

// Count total records (for pagination)
if ($table === 'manage_members') {
    $countSql = "SELECT COUNT(*) AS total FROM $table $searchQuery";
} else {
    $countSql = "SELECT COUNT(*) AS total FROM $table m LEFT JOIN member_master sup ON sup.member_id = m.reports_to_member_id $searchQuery";
}
$countStmt = $conn->prepare($countSql);
if (!$countStmt) {
    http_response_code(500);
    echo json_encode(["error" => "Count prepare failed: " . $conn->error]);
    exit;
}

// Bind all filter params except pagination values.
$countBindTypes = substr($types, 0, -2);
$countBindParams = array_slice($params, 0, -2);
if ($countBindTypes !== '') {
    $countStmt->bind_param($countBindTypes, ...$countBindParams);
}
$countStmt->execute();
$countResult = $countStmt->get_result();
$total = $countResult->fetch_assoc()['total'];
$countStmt->close();

// Final response
$response = [
    'members' => $data,
    'total_count' => $total,
    'total_pages' => ceil($total / $limit),
    'current_page' => $page
];

echo json_encode($response);
$conn->close();
