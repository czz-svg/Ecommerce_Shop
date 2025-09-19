<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$user_id = require_auth($pdo);
$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'DELETE') {
  parse_str($_SERVER['QUERY_STRING'] ?? '', $q);
  $product_id = intval($q['product_id'] ?? 0);
} else {
  $b = read_json();
  $product_id = intval($b['product_id'] ?? 0);
}
if ($product_id <= 0) json_err("product_id required");

$pdo->prepare("DELETE FROM saved_products WHERE user_id=? AND product_id=?")
    ->execute([$user_id, $product_id]);

json_ok(["message"=>"unsaved"]);
