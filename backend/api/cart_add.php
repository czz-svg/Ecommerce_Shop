<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$user_id = require_auth($pdo);
$body = read_json();
$product_id = intval($body['product_id'] ?? 0);
$quantity   = max(1, intval($body['quantity'] ?? 1));

if ($product_id <= 0) json_err("product_id required");
$stmt = $pdo->prepare("SELECT stock FROM products WHERE id=?");
$stmt->execute([$product_id]);
$row = $stmt->fetch();
if (!$row) json_err("Product not found", 404);

$ins = $pdo->prepare(
  "INSERT INTO cart (user_id, product_id, quantity)
   VALUES (?,?,?)
   ON DUPLICATE KEY UPDATE quantity = LEAST(quantity + VALUES(quantity), 999)"
);
$ins->execute([$user_id, $product_id, $quantity]);

json_ok(["message" => "Added to cart"]);
