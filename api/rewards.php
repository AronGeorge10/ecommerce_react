<?php
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';

$rewardOptions = [
    'flat_100' => [
        'id' => 'flat_100',
        'label' => '₹100 Store Coupon',
        'details' => 'Flat ₹100 off on eligible items (max 50% of cart value).',
        'points' => 100,
        'couponType' => 'flat',
        'value' => 100,
    ],
    'percent_10' => [
        'id' => 'percent_10',
        'label' => '10% Off Coupon',
        'details' => '10% discount on cart (capped at 50% of subtotal).',
        'points' => 250,
        'couponType' => 'percent',
        'value' => 10,
    ],
    'free_shipping' => [
        'id' => 'free_shipping',
        'label' => 'Free Shipping',
        'details' => 'Waives standard shipping fee for one order.',
        'points' => 500,
        'couponType' => 'shipping',
        'value' => 0,
    ],
];

function reward_transactions(mysqli $db, int $userId): array
{
    $stmt = $db->prepare('SELECT id, type, points, description, date FROM tbl_reward_transactions WHERE user_id = ? ORDER BY date DESC');
    $stmt->bind_param('i', $userId);
    $stmt->execute();
    $result = $stmt->get_result();
    $rows = [];
    while ($row = $result->fetch_assoc()) {
        $rows[] = [
            'id' => (int) $row['id'],
            'type' => $row['type'],
            'points' => (int) $row['points'],
            'description' => $row['description'] ?? '',
            'date' => $row['date'],
        ];
    }
    $stmt->close();
    return $rows;
}

$userId = isset($_REQUEST['user_id']) ? (int) $_REQUEST['user_id'] : 0;
if ($userId <= 0) {
    respond(['error' => 'user_id is required'], 422);
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $db->prepare('SELECT reward_points FROM tbl_user WHERE id = ? LIMIT 1');
    $stmt->bind_param('i', $userId);
    $stmt->execute();
    $res = $stmt->get_result();
    $row = $res ? $res->fetch_assoc() : null;
    $stmt->close();

    if (!$row) {
        respond(['error' => 'User not found'], 404);
    }

    respond([
        'rewardPoints' => (int) $row['reward_points'],
        'options' => array_values($rewardOptions),
        'transactions' => reward_transactions($db, $userId),
    ]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(['error' => 'Method not allowed'], 405);
}

$body = get_json_body();
$optionId = $body['option_id'] ?? '';

if ($optionId === '' || !isset($rewardOptions[$optionId])) {
    respond(['error' => 'Invalid reward option'], 422);
}

$option = $rewardOptions[$optionId];

$db->begin_transaction();

$stmt = $db->prepare('SELECT reward_points FROM tbl_user WHERE id = ? FOR UPDATE');
$stmt->bind_param('i', $userId);
$stmt->execute();
$res = $stmt->get_result();
$userRow = $res ? $res->fetch_assoc() : null;
$stmt->close();

if (!$userRow) {
    $db->rollback();
    respond(['error' => 'User not found'], 404);
}

$currentBalance = (int) $userRow['reward_points'];
if ($currentBalance < $option['points']) {
    $db->rollback();
    respond(['error' => 'Insufficient reward points'], 422);
}

$newBalance = $currentBalance - $option['points'];
$update = $db->prepare('UPDATE tbl_user SET reward_points = ? WHERE id = ?');
$update->bind_param('ii', $newBalance, $userId);
$update->execute();
$update->close();

$code = 'RW' . strtoupper(bin2hex(random_bytes(4)));
$expires = (new DateTime('+90 days'))->format('Y-m-d H:i:s');
$insertCoupon = $db->prepare('INSERT INTO tbl_reward_coupons (user_id, code, coupon_type, value, points_cost, is_used, created_at, expires_at) VALUES (?, ?, ?, ?, ?, 0, NOW(), ?)');
$insertCoupon->bind_param('issdis', $userId, $code, $option['couponType'], $option['value'], $option['points'], $expires);
$insertCoupon->execute();
$couponId = $insertCoupon->insert_id;
$insertCoupon->close();

$desc = sprintf('%s (Coupon: %s)', $option['label'], $code);
$insertTxn = $db->prepare("INSERT INTO tbl_reward_transactions (user_id, order_id, type, points, description, date) VALUES (?, 0, 'redeem', ?, ?, NOW())");
$insertTxn->bind_param('iis', $userId, $option['points'], $desc);
$insertTxn->execute();
$insertTxn->close();

$db->commit();

respond([
    'coupon' => [
        'id' => (int) $couponId,
        'code' => $code,
        'couponType' => $option['couponType'],
        'value' => (float) $option['value'],
        'pointsCost' => $option['points'],
        'expiresAt' => $expires,
        'isUsed' => false,
    ],
    'rewardPoints' => $newBalance,
    'transactions' => reward_transactions($db, $userId),
]);

