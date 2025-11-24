<?php
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(['error' => 'Method not allowed'], 405);
}

$body = get_json_body();
$email = strtolower(trim($body['email'] ?? ''));
$password = $body['password'] ?? '';

if ($email === '' || $password === '') {
    respond(['error' => 'Email and password are required'], 422);
}

$stmt = $db->prepare('SELECT id, name, email, address, reward_points, password FROM tbl_user WHERE email = ? LIMIT 1');
$stmt->bind_param('s', $email);
$stmt->execute();
$result = $stmt->get_result();
$row = $result ? $result->fetch_assoc() : null;
$stmt->close();

if (!$row || $row['password'] !== $password) {
    respond(['error' => 'Invalid credentials'], 401);
}

respond(['user' => map_user($row)]);

