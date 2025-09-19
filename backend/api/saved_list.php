<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$user_id = require_auth($pdo);

$join = isset($_GET['with_products']) ? (int)$_GET['with_products'] : 0;

if ($join) {
  $sql = "SELECT p.id, p.name, p.price, p.image_url, p.stock, p.description,
                 c.name AS category
          FROM saved_products s
          JOIN products p ON p.id = s.product_id
          LEFT JOIN categories c ON c.id = p.category_id
          WHERE s.user_id=?
          ORDER BY s.created_at DESC";
  $stm = $pdo->prepare($sql);
  $stm->execute([$user_id]);
  json_ok(["items"=>$stm->fetchAll()]);
} else {
  $stm = $pdo->prepare("SELECT product_id FROM saved_products WHERE user_id=?");
  $stm->execute([$user_id]);
  json_ok(["ids"=>array_column($stm->fetchAll(), 'product_id')]);
}
