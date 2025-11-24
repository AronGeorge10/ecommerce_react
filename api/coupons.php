<?php
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';

$userId = isset($_GET['user_id']) ? (int) $_GET['user_id'] : 0;
if ($userId <= 0) {
    respond(['error' => 'user_id is required'], 422);
}

$stmt = $db->prepare('SELECT id, code, coupon_type, value, points_cost, expires_at, is_used FROM tbl_reward_coupons WHERE user_id = ? AND (is_used = 0) ORDER BY created_at DESC');
$stmt->bind_param('i', $userId);
$stmt->execute();
$result = $stmt->get_result();
$coupons = [];
while ($row = $result->fetch_assoc()) {
    $coupons[] = [
        'id' => (int) $row['id'],
        'code' => $row['code'],
        'couponType' => $row['coupon_type'],
        'value' => (float) $row['value'],
        'pointsCost' => (int) $row['points_cost'],
        'expiresAt' => $row['expires_at'],
        'isUsed' => (int) $row['is_used'] === 1,
    ];
}
$stmt->close();

respond(['coupons' => $coupons]);

