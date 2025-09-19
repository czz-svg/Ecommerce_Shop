<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$user_id = require_auth($pdo);
$body = read_json();
$product_id = intval($body['product_id'] ?? 0);
if ($product_id <= 0) json_err("product_id required");

$chk = $pdo->prepare("SELECT id FROM products WHERE id=?");
$chk->execute([$product_id]);
if (!$chk->fetch()) json_err("Product not found", 404);

$pdo->prepare("INSERT IGNORE INTO saved_products (user_id, product_id) VALUES (?,?)")
    ->execute([$user_id, $product_id]);

json_ok(["message"=>"saved"]);
