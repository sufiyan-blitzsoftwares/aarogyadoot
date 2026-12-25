<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header('Content-Type: application/json');

// Get the database connection
require_once 'db_connect.php';

// Check if the request method is POST
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    // Get the raw POST data
    $postData = file_get_contents("php://input");

    // Decode the JSON data
    $data = json_decode($postData, true);

    // Validate the received data
    if (isset($data['user_id']) && isset($data['relation']) && isset($data['name'])) {
        $user_id = $data['user_id'];
        $relation = $data['relation'];
        $name = $data['name'];
        $age = isset($data['age']) ? $data['age'] : null;

        // Map relation to the corresponding database column
        $relation_to_column = [
            'father' => 'fatherName',
            'mother' => 'motherName',
            'wife' => 'wifeName',
            'spouse' => 'wifeName',
            'husband' => 'wifeName',
            'son' => 'sonName',
            'daughter' => 'daughterName',
            'brother' => 'brotherName',
            'sister' => 'sisterName',
            'grandfather' => 'grandFatherName',
            'grandmother' => 'grandMotherName',
        ];

        $relation_lower = strtolower($relation);

        if (array_key_exists($relation_lower, $relation_to_column)) {
            $column_to_update = $relation_to_column[$relation_lower];

            // Prepare the SQL statement to update the user_master table
            $sql = "UPDATE user_master SET $column_to_update = ? WHERE user_id = ?";
            $stmt = $conn->prepare($sql);

            if ($stmt) {
                $stmt->bind_param("si", $name, $user_id);

                if ($stmt->execute()) {
                    // Successfully updated
                    echo json_encode(['status' => 'success', 'message' => 'Family member added successfully.']);
                } else {
                    // Error executing the statement
                    echo json_encode(['status' => 'error', 'message' => 'Failed to add family member.']);
                }
                $stmt->close();
            } else {
                // Error preparing the statement
                echo json_encode(['status' => 'error', 'message' => 'Database error: could not prepare statement.']);
            }
        } else {
            // Invalid relation
            echo json_encode(['status' => 'error', 'message' => 'Invalid relation provided.']);
        }
    } else {
        // Required fields are missing
        echo json_encode(['status' => 'error', 'message' => 'Required fields are missing.']);
    }
} else {
    // Invalid request method
    echo json_encode(['status' => 'error', 'message' => 'Invalid request method.']);
}

$conn->close();
?>
