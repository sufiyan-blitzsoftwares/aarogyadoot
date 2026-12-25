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
require_once '../db.php';

function getCount($userRole, $dateCondition = "")
{
    global $conn;
    $sql = "SELECT COUNT(*) AS count FROM login_master WHERE userRole = ? $dateCondition";
    $stmt = $conn->prepare($sql);
    $stmt->bind_param("s", $userRole);
    $stmt->execute();
    $result = $stmt->get_result();
    return $result->fetch_assoc()['count'];
}

function getMemberCount($dateCondition = "")
{
    global $conn;
    $sql = "SELECT COUNT(*) AS count FROM member_master WHERE 1 $dateCondition";
    $result = $conn->query($sql);
    return $result->fetch_assoc()['count'];
}


function getVendorTypeCounts()
{
    global $conn;
    $vendorTypes = [
        'General Physician',
        'Children OPD',
        'Eyes Hospital',
        'ENT Hospital',
        'Dermatologist',
        'Ayurvedic Clinic',
        'Pathology',
        'Sonography / X-Ray / CT Scan',
        'Medical / Generic',
        'Govt Yojna',
        'Ambulance',
        'Blood Bank',
        'Speciality Hospital',
        'Multi-Speciality Hospital',
        'Multi-Speciality with Yojna'
    ];

    $counts = [];
    foreach ($vendorTypes as $vendorType) {
        $sqlVendorCount = "SELECT COUNT(*) AS vendorCount FROM vendor_master WHERE vendorType = ?";
        $stmtVendorCount = $conn->prepare($sqlVendorCount);
        $stmtVendorCount->bind_param("s", $vendorType);
        $stmtVendorCount->execute();
        $resultVendorCount = $stmtVendorCount->get_result();
        $vendorCount = $resultVendorCount->fetch_assoc()['vendorCount'];

        $sqlAppointmentCount = "
            SELECT COUNT(*) AS appointmentCount
            FROM vendor_service_appointment_master AS vsa
            INNER JOIN vendor_master AS vsm
            ON vsa.vendor_id = vsm.vendor_id
            WHERE vsa.status != 'Close' AND vsm.vendorType = ?";
        $stmtAppointmentCount = $conn->prepare($sqlAppointmentCount);
        $stmtAppointmentCount->bind_param("s", $vendorType);
        $stmtAppointmentCount->execute();
        $resultAppointmentCount = $stmtAppointmentCount->get_result();
        $appointmentCount = $resultAppointmentCount->fetch_assoc()['appointmentCount'];

        $counts[$vendorType] = [
            'vendorCount' => $vendorCount,
            'appointmentCount' => $appointmentCount
        ];
    }

    return $counts;
}

$userTotal = getCount('user');
$userToday = getCount('user', "AND DATE(added_at) = CURDATE()");
$vendorTotal = getCount('vendor');
$vendorToday = getCount('vendor', "AND DATE(added_at) = CURDATE()");
$memberTotal = getMemberCount();
$memberToday = getMemberCount("AND DATE(added_at) = CURDATE()");
$vendorTypeCounts = getVendorTypeCounts();

$response = [
    'user' => ['total' => $userTotal, 'today' => $userToday],
    'vendor' => ['total' => $vendorTotal, 'today' => $vendorToday],
    'vendorTypeCounts' => $vendorTypeCounts,
     'member' => ['total' => $memberTotal, 'today' => $memberToday]
];

echo json_encode($response);

$conn->close();
