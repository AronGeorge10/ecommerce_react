<?php
declare(strict_types=1);

$origin = $_SERVER['HTTP_ORIGIN'] ?? '*';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: ' . $origin);
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$db = new mysqli('localhost', 'root', '', 'ecommerce');
if ($db->connect_errno) {
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed']);
    exit;
}

function respond(array $payload, int $status = 200): void
{
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

function get_json_body(): array
{
    $raw = file_get_contents('php://input');
    if (!$raw) {
        return [];
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function map_product(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'name' => $row['name'],
        'price' => (float) $row['price'],
        'description' => $row['description'] ?? '',
        'img' => '/assets/img/' . ($row['img'] ?? ''),
        'stock' => (int) $row['stock'],
    ];
}

function map_user(array $row): array
{
    return [
        'id' => (int) $row['id'],
        'name' => $row['name'],
        'email' => $row['email'],
        'address' => $row['address'] ?? '',
        'rewardPoints' => (int) ($row['reward_points'] ?? 0),
    ];
}

function calculate_coupon_discount(?array $coupon, float $subtotal, float $shipping): array
{
    if (!$coupon) {
        return [
            'product_discount' => 0.0,
            'shipping_discount' => 0.0,
            'total_discount' => 0.0,
        ];
    }

    $type = $coupon['coupon_type'] ?? '';
    $value = isset($coupon['value']) ? (float) $coupon['value'] : 0.0;
    $safeSubtotal = max(0.0, $subtotal);
    $safeShipping = max(0.0, $shipping);

    if ($type === 'shipping') {
        $shippingDiscount = $value > 0 ? min($safeShipping, $value) : $safeShipping;
        return [
            'product_discount' => 0.0,
            'shipping_discount' => round($shippingDiscount, 2),
            'total_discount' => round($shippingDiscount, 2),
        ];
    }

    if ($safeSubtotal <= 0) {
        return [
            'product_discount' => 0.0,
            'shipping_discount' => 0.0,
            'total_discount' => 0.0,
        ];
    }

    $maxDiscount = min($safeSubtotal * 0.5, $safeSubtotal);
    $productDiscount = 0.0;

    if ($type === 'flat') {
        $productDiscount = min($value, $maxDiscount);
    } elseif ($type === 'percent') {
        $percent = max(0.0, min(100.0, $value));
        $productDiscount = min($safeSubtotal * $percent / 100.0, $maxDiscount);
    }

    $rounded = round(max(0.0, $productDiscount), 2);

    return [
        'product_discount' => $rounded,
        'shipping_discount' => 0.0,
        'total_discount' => $rounded,
    ];
}

