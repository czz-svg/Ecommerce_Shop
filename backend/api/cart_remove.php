<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$user_id = require_auth($pdo);

$method = $_SERVER['REQUEST_METHOD'];
if ($method === 'DELETE') {
  parse_str($_SERVER['QUERY_STRING'] ?? '', $query);
  $product_id = intval($query['product_id'] ?? 0);
} else {
  $body = read_json();
  $product_id = intval($body['product_id'] ?? 0);
}

if ($product_id <= 0) json_err("product_id required");

$del = $pdo->prepare("DELETE FROM cart WHERE user_id=? AND product_id=?");
$del->execute([$user_id, $product_id]);

json_ok(["message" => "Removed"]);
