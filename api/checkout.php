<?php
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(['error' => 'Method not allowed'], 405);
}

$body = get_json_body();
$userId = isset($body['user_id']) ? (int) $body['user_id'] : 0;
$couponId = isset($body['coupon_id']) ? (int) $body['coupon_id'] : 0;

if ($userId <= 0) {
    respond(['error' => 'user_id is required'], 422);
}

$cartStmt = $db->prepare('SELECT c.id as cart_id, c.product_id, c.quantity, p.* FROM tbl_cart c INNER JOIN tbl_products p ON p.id = c.product_id WHERE c.user_id = ?');
$cartStmt->bind_param('i', $userId);
$cartStmt->execute();
$cartResult = $cartStmt->get_result();
$cartItems = [];
while ($row = $cartResult->fetch_assoc()) {
    $cartItems[] = $row;
}
$cartStmt->close();

if (count($cartItems) === 0) {
    respond(['error' => 'Cart is empty'], 422);
}

$userStmt = $db->prepare('SELECT id, reward_points FROM tbl_user WHERE id = ?');
$userStmt->bind_param('i', $userId);
$userStmt->execute();
$userResult = $userStmt->get_result();
$userRow = $userResult ? $userResult->fetch_assoc() : null;
$userStmt->close();

if (!$userRow) {
    respond(['error' => 'User not found'], 404);
}

$activeCoupon = null;
if ($couponId > 0) {
    $couponStmt = $db->prepare('SELECT * FROM tbl_reward_coupons WHERE id = ? AND user_id = ? AND is_used = 0 LIMIT 1');
    $couponStmt->bind_param('ii', $couponId, $userId);
    $couponStmt->execute();
    $couponRes = $couponStmt->get_result();
    $couponRow = $couponRes ? $couponRes->fetch_assoc() : null;
    $couponStmt->close();
    if ($couponRow) {
        $expires = $couponRow['expires_at'];
        if (!$expires || strtotime($expires) >= time()) {
            $activeCoupon = $couponRow;
        }
    }
}

$subtotal = 0.0;
foreach ($cartItems as $item) {
    $subtotal += (float) $item['price'] * (int) $item['quantity'];
}
$shipping = count($cartItems) > 0 ? 100.99 : 0.0;
$discounts = calculate_coupon_discount($activeCoupon, $subtotal, $shipping);
$payableSubtotal = max(0.0, $subtotal - $discounts['product_discount']);
$payableShipping = max(0.0, $shipping - $discounts['shipping_discount']);
$total = round($payableSubtotal + $payableShipping, 2);
$rewardsEarned = $activeCoupon ? 0 : (int) floor($payableSubtotal / 100);

$db->begin_transaction();

$orderStmt = $db->prepare('INSERT INTO tbl_orders (user_id, order_date, total_amount, payment_status, delivery_status, points_earned, created_at) VALUES (?, NOW(), ?, "paid", "pending", ?, NOW())');
$orderStmt->bind_param('idi', $userId, $total, $rewardsEarned);
$orderStmt->execute();
$orderId = $orderStmt->insert_id;
$orderStmt->close();

foreach ($cartItems as $item) {
    $productId = (int) $item['product_id'];
    $quantity = (int) $item['quantity'];
    $stock = (int) $item['stock'];
    if ($quantity > $stock) {
        $db->rollback();
        respond(['error' => "Insufficient stock for {$item['name']}"], 409);
    }

    $updateStock = $db->prepare('UPDATE tbl_products SET stock = stock - ? WHERE id = ?');
    $updateStock->bind_param('ii', $quantity, $productId);
    $updateStock->execute();
    $updateStock->close();

    $itemStmt = $db->prepare('INSERT INTO tbl_order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)');
    $price = (float) $item['price'];
    $itemStmt->bind_param('iiid', $orderId, $productId, $quantity, $price);
    $itemStmt->execute();
    $itemStmt->close();
}

$paymentStmt = $db->prepare('INSERT INTO tbl_payments (order_id, payment_id, amount, status, created_at) VALUES (?, ?, ?, "paid", NOW())');
$paymentId = 'manual_' . uniqid();
$paymentStmt->bind_param('isd', $orderId, $paymentId, $total);
$paymentStmt->execute();
$paymentStmt->close();

if ($activeCoupon) {
    $markCoupon = $db->prepare('UPDATE tbl_reward_coupons SET is_used = 1 WHERE id = ?');
    $markCoupon->bind_param('i', $activeCoupon['id']);
    $markCoupon->execute();
    $markCoupon->close();
}

if ($rewardsEarned > 0) {
    $newBalance = (int) $userRow['reward_points'] + $rewardsEarned;
    $updatePoints = $db->prepare('UPDATE tbl_user SET reward_points = ? WHERE id = ?');
    $updatePoints->bind_param('ii', $newBalance, $userId);
    $updatePoints->execute();
    $updatePoints->close();

    $txnStmt = $db->prepare("INSERT INTO tbl_reward_transactions (user_id, order_id, type, points, description, date) VALUES (?, ?, 'earn', ?, ?, NOW())");
    $description = "Reward earned from order #{$orderId}";
    $txnStmt->bind_param('iiis', $userId, $orderId, $rewardsEarned, $description);
    $txnStmt->execute();
    $txnStmt->close();
    $userRow['reward_points'] = $newBalance;
}

$clearCart = $db->prepare('DELETE FROM tbl_cart WHERE user_id = ?');
$clearCart->bind_param('i', $userId);
$clearCart->execute();
$clearCart->close();

$db->commit();

respond([
    'summary' => [
        'subtotal' => round($subtotal, 2),
        'shipping' => round($shipping, 2),
        'productDiscount' => $discounts['product_discount'],
        'shippingDiscount' => $discounts['shipping_discount'],
        'total' => $total,
        'rewardsEarned' => $rewardsEarned,
        'couponCode' => $activeCoupon['code'] ?? null,
        'itemCount' => count($cartItems),
    ],
    'rewardPoints' => (int) $userRow['reward_points'],
]);

