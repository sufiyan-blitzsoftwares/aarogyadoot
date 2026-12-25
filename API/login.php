<?php
// require_once 'db.php';
// $data = json_decode(file_get_contents("php://input"), true);

// $mobileNumber = $data['mobileNumber'];
// $password = $data['password'];

// $sql = "SELECT * FROM login_master WHERE mobileNumber = ?";
// $stmt = $conn->prepare($sql);
// $stmt->bind_param("s", $mobileNumber);
// $stmt->execute();
// $result = $stmt->get_result();

// if ($result->num_rows > 0) {
//     $user = $result->fetch_assoc();

//     if ($password == $user['password']) {
//         $response = [
//             'success' => true,
//             'user' => [
//                 'login_id' => $user['login_id'],
//                 'userRole' => $user['userRole'],
//                 'token' => $user['password'],
//             ]
//         ];

//         if ($user['userRole'] == 'user') {
//             $userSql = "SELECT * FROM user_master WHERE login_id = ?";
//             $userStmt = $conn->prepare($userSql);
//             $userStmt->bind_param("i", $user['login_id']);
//             $userStmt->execute();
//             $userResult = $userStmt->get_result();

//             if ($userResult->num_rows > 0) {
//                 $userDetails = $userResult->fetch_assoc();
//                 $response['user']['extraDetails'] = $userDetails;
//             } else {
//                 $response['user']['message'] = 'User details not found.';
//             }

//             $userStmt->close();
//         } elseif ($user['userRole'] == 'vendor') {
//             $vendorSql = "SELECT * FROM vendor_master WHERE login_id = ?";
//             $vendorStmt = $conn->prepare($vendorSql);
//             $vendorStmt->bind_param("i", $user['login_id']);
//             $vendorStmt->execute();
//             $vendorResult = $vendorStmt->get_result();

//             if ($vendorResult->num_rows > 0) {
//                 $vendorDetails = $vendorResult->fetch_assoc();
//                 $response['user']['extraDetails'] = $vendorDetails;
//             } else {
//                 $response['user']['message'] = 'Vendor details not found.';
//             }

//             $vendorStmt->close();
//         }

//         echo json_encode($response);
//     } else {
//         echo json_encode(['success' => false, 'message' => 'Incorrect password.']);
//     }
// } else {
//     echo json_encode(['success' => false, 'message' => 'User not found.']);
// }

// $stmt->close();
// $conn->close();


header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'db.php';

$data = json_decode(file_get_contents("php://input"), true);
$mobileNumber = $data['mobileNumber'];
$password = $data['password'];

$sql = "SELECT * FROM login_master WHERE mobileNumber = ?";
$stmt = $conn->prepare($sql);
$stmt->bind_param("s", $mobileNumber);
$stmt->execute();
$result = $stmt->get_result();

if ($result->num_rows > 0) {
    $user = $result->fetch_assoc();

    // If you're using hashed passwords:
    // if (password_verify($password, $user['password']))
    if ($password == $user['password']) {
        $response = [
            'success' => true,
            'user' => [
                'login_id' => $user['login_id'],
                'userRole' => $user['userRole'],
                'token' => $user['password'],
            ]
        ];

        if ($user['userRole'] == 'user') {
            $userSql = "SELECT * FROM user_master WHERE login_id = ?";
            $userStmt = $conn->prepare($userSql);
            $userStmt->bind_param("i", $user['login_id']);
            $userStmt->execute();
            $userResult = $userStmt->get_result();

            if ($userResult->num_rows > 0) {
                $response['user']['extraDetails'] = $userResult->fetch_assoc();
            }

            $userStmt->close();
        } elseif ($user['userRole'] == 'vendor') {
            $vendorSql = "SELECT * FROM vendor_master WHERE login_id = ?";
            $vendorStmt = $conn->prepare($vendorSql);
            $vendorStmt->bind_param("i", $user['login_id']);
            $vendorStmt->execute();
            $vendorResult = $vendorStmt->get_result();

            if ($vendorResult->num_rows > 0) {
                $response['user']['extraDetails'] = $vendorResult->fetch_assoc();
            }

            $vendorStmt->close();
        } elseif ($user['userRole'] == 'member') {
            $memberSql = "SELECT * FROM member_master WHERE login_id = ?";
            $memberStmt = $conn->prepare($memberSql);
            $memberStmt->bind_param("i", $user['login_id']);
            $memberStmt->execute();
            $memberResult = $memberStmt->get_result();

            if ($memberResult->num_rows > 0) {
                $memberRow = $memberResult->fetch_assoc();
                $memberId = $memberRow['member_id'] ?? null;
                $status = strtolower(trim((string) ($memberRow['status'] ?? '')));
                $isActiveMember = $status === 'active';
                $aarogyadootId = $isActiveMember ? trim($memberRow['aarogyadootIdNumber'] ?? '') : '';
                $response['user']['extraDetails'] = $memberRow;
                $response['user']['extraDetails']['member_id'] = $memberId;
                $response['user']['extraDetails']['aarogyadootIdNumber'] = $aarogyadootId;
            }

            $memberStmt->close();
        }

        echo json_encode($response);
    } else {
        echo json_encode(['success' => false, 'message' => 'Incorrect password.']);
    }
} else {
    echo json_encode(['success' => false, 'message' => 'User not found.']);
}

$stmt->close();
$conn->close();
