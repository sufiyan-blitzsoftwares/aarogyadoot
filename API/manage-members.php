<?php
// Enable error reporting (disable in production)
ini_set('display_errors', 1);
error_reporting(E_ALL);

// Handle CORS
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

// Handle preflight request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'db.php'; // Adjust path if needed

$response = ['status' => 'error', 'message' => 'Something went wrong'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Collect form data
    $fields = ['state', 'cmd', 'md', 'am', 'dc', 'tl', 'tc', 'pincode'];
    $data = [];

    foreach ($fields as $field) {
        $data[$field] = $_POST[$field] ?? '';
    }

    // Validate required fields
    if (empty($data['state']) || empty($data['pincode'])) {
        echo json_encode([
            'status' => 'error',
            'message' => 'State and Pincode are required.'
        ]);
        exit;
    }

    // Prepare SQL insert
    $sql = "INSERT INTO manage_members (state, cmd, md, am, dc, tl, tc, pincode)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
    $stmt = $conn->prepare($sql);

    if (!$stmt) {
        echo json_encode([
            'status' => 'error',
            'message' => 'Prepare failed: ' . $conn->error
        ]);
        exit;
    }

    $stmt->bind_param(
        "ssssssss",
        $data['state'],
        $data['cmd'],
        $data['md'],
        $data['am'],
        $data['dc'],
        $data['tl'],
        $data['tc'],
        $data['pincode']
    );

    if ($stmt->execute()) {
        $response = [
            'status' => 'success',
            'message' => 'Member details submitted successfully.'
        ];
    } else {
        $response['message'] = 'Execute failed: ' . $stmt->error;
    }

    $stmt->close();
} else {
    $response['message'] = 'Invalid request method.';
}

$conn->close();
echo json_encode($response);
