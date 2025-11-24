<?php
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';

$userId = isset($_REQUEST['user_id']) ? (int) $_REQUEST['user_id'] : 0;
if ($userId <= 0) {
    respond(['error' => 'user_id is required'], 422);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $db->prepare('SELECT id, name, email, address, reward_points FROM tbl_user WHERE id = ? LIMIT 1');
    $stmt->bind_param('i', $userId);
    $stmt->execute();
    $result = $stmt->get_result();
    $row = $result ? $result->fetch_assoc() : null;
    $stmt->close();

    if (!$row) {
        respond(['error' => 'User not found'], 404);
    }

    respond(['user' => map_user($row)]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(['error' => 'Method not allowed'], 405);
}

$body = get_json_body();
$address = trim($body['address'] ?? '');

if ($address === '') {
    respond(['error' => 'Address cannot be empty'], 422);
}

$stmt = $db->prepare('UPDATE tbl_user SET address = ? WHERE id = ?');
$stmt->bind_param('si', $address, $userId);
$stmt->execute();
$stmt->close();

respond(['message' => 'Address updated successfully']);

