<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$user_id = require_auth($pdo);
$role = $pdo->prepare("SELECT role FROM users WHERE id=?");
$role->execute([$user_id]);
if ($role->fetchColumn() !== 'admin') json_err("Permission denied", 403);

if ($_SERVER['REQUEST_METHOD']==='DELETE') { parse_str($_SERVER['QUERY_STRING'] ?? '', $q); $id=intval($q['id'] ?? 0); }
else { $b=read_json(); $id=intval($b['id'] ?? 0); }
if ($id<=0) json_err("id required");

$pdo->beginTransaction();
try {
  // dọn bảng phụ nếu tồn tại
  $pdo->prepare("DELETE FROM saved_products WHERE product_id=?")->execute([$id]);
  if ($pdo->query("SHOW TABLES LIKE 'cart'")->rowCount())         $pdo->prepare("DELETE FROM cart WHERE product_id=?")->execute([$id]);
  if ($pdo->query("SHOW TABLES LIKE 'order_items'")->rowCount())  $pdo->prepare("DELETE FROM order_items WHERE product_id=?")->execute([$id]);

  $del = $pdo->prepare("DELETE FROM products WHERE id=?"); $del->execute([$id]);
  if ($del->rowCount()===0){ $pdo->rollBack(); json_err("Product not found",404); }
  $pdo->commit();
  json_ok(["message"=>"Deleted","id"=>$id]);
} catch (Throwable $e) {
  $pdo->rollBack(); json_err("Delete failed: ".$e->getMessage(),500);
}
