// <?php
// // Enable error reporting (disable in production)
// ini_set('display_errors', 1);
// error_reporting(E_ALL);

// // CORS headers
// header("Access-Control-Allow-Origin: *");
// header("Access-Control-Allow-Methods: POST, OPTIONS");
// header("Access-Control-Allow-Headers: Content-Type, Authorization");
// header("Content-Type: application/json");

// // Handle preflight
// if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
//     http_response_code(200);
//     exit();
// }

// require_once 'db.php'; // Adjust the path as needed

// $response = ['status' => 'error', 'message' => 'Something went wrong'];

// // Get client IP address
// function getClientIp() {
//     return $_SERVER['HTTP_CLIENT_IP'] ?? 
//           $_SERVER['HTTP_X_FORWARDED_FOR'] ?? 
//           $_SERVER['REMOTE_ADDR'] ?? 'UNKNOWN';
// }

// if ($_SERVER['REQUEST_METHOD'] === 'POST') {
//     // Support both JSON and form-data
//     $input = json_decode(file_get_contents("php://input"), true);
//     if (!is_array($input)) {
//         $input = $_POST;
//     }

//     $fields = ['state', 'cmd', 'md', 'am', 'dc', 'tl', 'tc', 'pincode'];
//     $data = [];

//     foreach ($fields as $field) {
//         $data[$field] = trim($input[$field] ?? '');
//     }

//     // Validate required fields
//     if (empty($data['state']) ) {
//         echo json_encode([
//             'status' => 'error',
//             'message' => 'State is required.'
//         ]);
//         exit;
//     }

//     // Validate pincode: must be numeric and exactly 6 digits
//     // if (!preg_match('/^\d{6}$/', $data['pincode'])) {
//     //     echo json_encode([
//     //         'status' => 'error',
//     //         'message' => 'Pincode must be a 6-digit number.'
//     //     ]);
//     //     exit;
//     // }

//     // Check for duplicate entry (based on state + pincode)
//     $checkSql = "SELECT id FROM manage_members WHERE state = ? ";
//     $checkStmt = $conn->prepare($checkSql);
//     $checkStmt->bind_param("s", $data['state']);
//     $checkStmt->execute();
//     $checkStmt->store_result();

//     if ($checkStmt->num_rows > 0) {
//         echo json_encode([
//             'status' => 'error',
//             'message' => 'Duplicate entry: this state and pincode combination already exists.'
//         ]);
//         $checkStmt->close();
//         exit;
//     }
//     $checkStmt->close();

//     // Insert new record
//     $sql = "INSERT INTO manage_members (state, cmd, md, am, dc, tl, tc, pincode)
//             VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
//     $stmt = $conn->prepare($sql);

//     if (!$stmt) {
//         echo json_encode([
//             'status' => 'error',
//             'message' => 'Prepare failed: ' . $conn->error
//         ]);
//         exit;
//     }

//     $stmt->bind_param(
//         "ssssssss",
//         $data['state'],
//         $data['cmd'],
//         $data['md'],
//         $data['am'],
//         $data['dc'],
//         $data['tl'],
//         $data['tc'],
//         $data['pincode']
//     );

//     if ($stmt->execute()) {
//         $response = [
//             'status' => 'success',
//             'message' => 'Member added successfully.',
//             'client_ip' => getClientIp()
//         ];
//     } else {
//         $response['message'] = 'Execute failed: ' . $stmt->error;
//     }

//     $stmt->close();
// } else {
//     $response['message'] = 'Invalid request method.';
// }

// $conn->close();
// echo json_encode($response);

//....................................................................
// Enable error reporting (disable in production)
ini_set('display_errors', 1);
error_reporting(E_ALL);

// CORS headers
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Content-Type: application/json");

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'db.php';

$response = ['status' => 'error', 'message' => 'Something went wrong'];

// Function to get client IP address
function getClientIp() {
    return $_SERVER['HTTP_CLIENT_IP'] ?? 
           $_SERVER['HTTP_X_FORWARDED_FOR'] ?? 
           $_SERVER['REMOTE_ADDR'] ?? 'UNKNOWN';
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Handle both JSON and form-data
    $input = json_decode(file_get_contents("php://input"), true);
    if (!is_array($input)) {
        $input = $_POST;
    }

    $action = $input['action'] ?? 'add'; // default to add
    $id = isset($input['id']) ? intval($input['id']) : 0;

    // Common fields
    $fields = ['state', 'cmd', 'md', 'am', 'dc', 'tl', 'tc', 'Aarogyadoot'];
    $data = [];
    foreach ($fields as $field) {
        $data[$field] = trim($input[$field] ?? '');
    }

    if ($action === 'delete') {
        // DELETE logic
        if (!$id) {
            echo json_encode(['status' => 'error', 'message' => 'ID required for deletion']);
            exit;
        }

        $stmt = $conn->prepare("DELETE FROM manage_members WHERE id = ?");
        $stmt->bind_param("i", $id);
        if ($stmt->execute()) {
            $response = [
                'status' => 'success',
                'message' => 'Member deleted successfully.',
                'client_ip' => getClientIp()
            ];
        } else {
            $response['message'] = 'Delete failed: ' . $stmt->error;
        }
        $stmt->close();

    } elseif ($action === 'update') {
        // UPDATE logic
        if (!$id) {
            echo json_encode(['status' => 'error', 'message' => 'ID required for update']);
            exit;
        }

        $stmt = $conn->prepare("UPDATE manage_members SET state=?, cmd=?, md=?, am=?, dc=?, tl=?, tc=?, Aarogyadoot=? WHERE id=?");
        $stmt->bind_param(
            "ssssssssi",
            $data['state'],
            $data['cmd'],
            $data['md'],
            $data['am'],
            $data['dc'],
            $data['tl'],
            $data['tc'],
            $data['Aarogyadoot'],
            $id
        );

        if ($stmt->execute()) {
            $response = [
                'status' => 'success',
                'message' => 'State entries updated successfully.',
                'client_ip' => getClientIp()
            ];
        } else {
            $response['message'] = 'Update failed: ' . $stmt->error;
        }
        $stmt->close();

    } else {
        // ADD logic (default)
        if (empty($data['state'])) {
            echo json_encode(['status' => 'error', 'message' => 'State is required.']);
            exit;
        }

        // Optional: Pincode validation
        // if (!preg_match('/^\d{6}$/', $data['pincode'])) {
        //     echo json_encode(['status' => 'error', 'message' => 'Pincode must be a 6-digit number.']);
        //     exit;
        // }

        // Prevent duplicate (example based on state + pincode)
        $checkSql = "SELECT id FROM manage_members WHERE state = ?";
        $checkStmt = $conn->prepare($checkSql);
        $checkStmt->bind_param("s", $data['state']);
        $checkStmt->execute();
        $checkStmt->store_result();

        if ($checkStmt->num_rows > 0) {
            echo json_encode(['status' => 'error', 'message' => 'Duplicate entry: this state already exists.']);
            $checkStmt->close();
            exit;
        }
        $checkStmt->close();

        // Insert new record
        $stmt = $conn->prepare("INSERT INTO manage_members (state, cmd, md, am, dc, tl, tc, Aarogyadoot) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
        $stmt->bind_param(
            "ssssssss",
            $data['state'],
            $data['cmd'],
            $data['md'],
            $data['am'],
            $data['dc'],
            $data['tl'],
            $data['tc'],
            $data['Aarogyadoot']
        );

        if ($stmt->execute()) {
            $response = [
                'status' => 'success',
                'message' => 'State entries added successfully.',
                'client_ip' => getClientIp()
            ];
        } else {
            $response['message'] = 'Insert failed: ' . $stmt->error;
        }

        $stmt->close();
    }

} else {
    $response['message'] = 'Invalid request method.';
}

$conn->close();
echo json_encode($response);
