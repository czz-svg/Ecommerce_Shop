<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$user_id = require_auth($pdo);

$sql = "SELECT c.product_id, c.quantity,
               p.name, p.price, p.image_url, p.stock
        FROM cart c
        JOIN products p ON p.id = c.product_id
        WHERE c.user_id = ?
        ORDER BY c.created_at DESC";
$stmt = $pdo->prepare($sql);
$stmt->execute([$user_id]);
$items = $stmt->fetchAll();

$total = 0;
foreach ($items as $it) {
  $total += (float)$it['price'] * (int)$it['quantity'];
}

json_ok(["items" => $items, "total" => round($total, 2)]);
