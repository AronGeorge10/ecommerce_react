<?php
declare(strict_types=1);
require __DIR__ . '/bootstrap.php';

$result = $db->query('SELECT * FROM tbl_products ORDER BY created_at DESC');
$products = [];
if ($result) {
    while ($row = $result->fetch_assoc()) {
        $products[] = map_product($row);
    }
    $result->free();
}

respond(['products' => $products]);

