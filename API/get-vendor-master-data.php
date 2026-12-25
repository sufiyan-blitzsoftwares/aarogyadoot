<?php
require_once 'db.php';

$sql = "SELECT DISTINCT taluka, district, city FROM vendor_master";
$stmt = $conn->prepare($sql);
$stmt->execute();
$result = $stmt->get_result();

$data = [
    'taluka' => [],
    'district' => [],
    'city' => []
];

while ($row = $result->fetch_assoc()) {
    if (!in_array($row['taluka'], $data['taluka']) && !empty($row['taluka'])) {
        $data['taluka'][] = $row['taluka'];
    }
    if (!in_array($row['district'], $data['district']) && !empty($row['district'])) {
        $data['district'][] = $row['district'];
    }
    if (!in_array($row['city'], $data['city']) && !empty($row['city'])) {
        $data['city'][] = $row['city'];
    }
}

header('Content-Type: application/json');
echo json_encode($data);

$stmt->close();
$conn->close();
