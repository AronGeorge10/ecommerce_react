<?php
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(['error' => 'Method not allowed'], 405);
}

$body = get_json_body();
$name = trim($body['name'] ?? '');
$email = strtolower(trim($body['email'] ?? ''));
$password = $body['password'] ?? '';
$address = trim($body['address'] ?? '');

if ($name === '' || $email === '' || $password === '') {
    respond(['error' => 'Name, email and password are required'], 422);
}

$check = $db->prepare('SELECT id FROM tbl_user WHERE email = ? LIMIT 1');
$check->bind_param('s', $email);
$check->execute();
$exists = $check->get_result()->fetch_assoc();
$check->close();

if ($exists) {
    respond(['error' => 'Email already registered'], 409);
}

$stmt = $db->prepare('INSERT INTO tbl_user (name, email, password, address, reward_points) VALUES (?, ?, ?, ?, 0)');
$stmt->bind_param('ssss', $name, $email, $password, $address);
$success = $stmt->execute();
$userId = $success ? $stmt->insert_id : null;
$stmt->close();

if (!$success || !$userId) {
    respond(['error' => 'Unable to create account'], 500);
}

$select = $db->prepare('SELECT id, name, email, address, reward_points FROM tbl_user WHERE id = ? LIMIT 1');
$select->bind_param('i', $userId);
$select->execute();
$result = $select->get_result();
$userRow = $result ? $result->fetch_assoc() : null;
$select->close();

respond(['user' => map_user($userRow ?? [])], 201);

