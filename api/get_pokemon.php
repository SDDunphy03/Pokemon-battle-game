<?php
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

$servername = "localhost";
$username = "root";
$password = "";
$dbname = "pokemon_db";

$conn = new mysqli($servername, $username, $password, $dbname);

if ($conn->connect_error) {
    http_response_code(500);
    echo json_encode(['error' => "Connection failed: " . $conn->connect_error, 'details' => $conn->connect_error]);
    exit();
}

$sql = "SELECT id, name, image_url, hp, attack_power, type FROM pokemon";
$result = $conn->query($sql);

$pokemon_list = [];

if ($result) {
    if ($result->num_rows > 0) {
        while($row = $result->fetch_assoc()) {
            $row['id'] = (int)$row['id'];
            $row['hp'] = (int)$row['hp'];
            $row['attack_power'] = (int)$row['attack_power'];
            $pokemon_list[] = $row;
        }
    }
} else {
    http_response_code(500);
    echo json_encode(['error' => "Query failed: " . $conn->error, 'sql_error' => $conn->error]);
    $conn->close();
    exit();
}

echo json_encode($pokemon_list);

$conn->close();
?>
