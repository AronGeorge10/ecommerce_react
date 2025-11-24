<?php
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';

function fetch_cart_items(mysqli $db, int $userId): array
{
    $stmt = $db->prepare('SELECT c.id as cart_id, c.product_id, c.quantity, p.* FROM tbl_cart c INNER JOIN tbl_products p ON p.id = c.product_id WHERE c.user_id = ?');
    $stmt->bind_param('i', $userId);
    $stmt->execute();
    $result = $stmt->get_result();
    $items = [];
    while ($row = $result->fetch_assoc()) {
        $items[] = [
            'cartId' => (int) $row['cart_id'],
            'productId' => (int) $row['product_id'],
            'quantity' => (int) $row['quantity'],
            'product' => map_product($row),
        ];
    }
    $stmt->close();
    return $items;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $userId = isset($_GET['user_id']) ? (int) $_GET['user_id'] : 0;
    if ($userId <= 0) {
        respond(['error' => 'user_id is required'], 422);
    }
    $items = fetch_cart_items($db, $userId);
    respond(['items' => $items]);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(['error' => 'Method not allowed'], 405);
}

$payload = get_json_body();
$userId = isset($payload['user_id']) ? (int) $payload['user_id'] : 0;
$action = $payload['action'] ?? '';
$productId = isset($payload['product_id']) ? (int) $payload['product_id'] : 0;
$quantity = isset($payload['quantity']) ? (int) $payload['quantity'] : 1;

if ($userId <= 0 || $action === '') {
    respond(['error' => 'Invalid payload'], 422);
}

if (in_array($action, ['add', 'update'], true) && $productId <= 0) {
    respond(['error' => 'product_id is required'], 422);
}

if ($action === 'add') {
    $quantity = max(1, $quantity);
    $productStmt = $db->prepare('SELECT stock FROM tbl_products WHERE id = ? LIMIT 1');
    $productStmt->bind_param('i', $productId);
    $productStmt->execute();
    $productRes = $productStmt->get_result();
    $productRow = $productRes ? $productRes->fetch_assoc() : null;
    $productStmt->close();

    if (!$productRow) {
        respond(['error' => 'Product not found'], 404);
    }

    $stock = (int) $productRow['stock'];

    $checkStmt = $db->prepare('SELECT id, quantity FROM tbl_cart WHERE user_id = ? AND product_id = ? LIMIT 1');
    $checkStmt->bind_param('ii', $userId, $productId);
    $checkStmt->execute();
    $checkRes = $checkStmt->get_result();
    $existing = $checkRes ? $checkRes->fetch_assoc() : null;
    $checkStmt->close();

    $existingQty = $existing ? (int) $existing['quantity'] : 0;
    $desired = $existingQty + $quantity;
    if ($desired > $stock) {
        respond(['error' => "Only {$stock} unit(s) available."], 422);
    }

    if ($existing) {
        $update = $db->prepare('UPDATE tbl_cart SET quantity = ? WHERE id = ?');
        $update->bind_param('ii', $desired, $existing['id']);
        $update->execute();
        $update->close();
    } else {
        $insert = $db->prepare('INSERT INTO tbl_cart (user_id, product_id, quantity) VALUES (?, ?, ?)');
        $insert->bind_param('iii', $userId, $productId, $quantity);
        $insert->execute();
        $insert->close();
    }

    $items = fetch_cart_items($db, $userId);
    respond(['items' => $items, 'message' => 'Item added to cart']);
}

if ($action === 'update') {
    $quantity = max(1, $quantity);
    $productStmt = $db->prepare('SELECT stock FROM tbl_products WHERE id = ? LIMIT 1');
    $productStmt->bind_param('i', $productId);
    $productStmt->execute();
    $productRes = $productStmt->get_result();
    $productRow = $productRes ? $productRes->fetch_assoc() : null;
    $productStmt->close();

    if (!$productRow) {
        respond(['error' => 'Product not found'], 404);
    }

    $stock = (int) $productRow['stock'];
    if ($quantity > $stock) {
        respond(['error' => "Max stock available is {$stock}."], 422);
    }

    $update = $db->prepare('UPDATE tbl_cart SET quantity = ? WHERE user_id = ? AND product_id = ?');
    $update->bind_param('iii', $quantity, $userId, $productId);
    $update->execute();
    $update->close();

    $items = fetch_cart_items($db, $userId);
    respond(['items' => $items]);
}

if ($action === 'remove') {
    $delete = $db->prepare('DELETE FROM tbl_cart WHERE user_id = ? AND product_id = ?');
    $delete->bind_param('ii', $userId, $productId);
    $delete->execute();
    $delete->close();
    $items = fetch_cart_items($db, $userId);
    respond(['items' => $items]);
}

if ($action === 'clear') {
    $clear = $db->prepare('DELETE FROM tbl_cart WHERE user_id = ?');
    $clear->bind_param('i', $userId);
    $clear->execute();
    $clear->close();
    respond(['items' => []]);
}

respond(['error' => 'Unsupported action'], 400);

