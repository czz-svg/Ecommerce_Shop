<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

if ($_SERVER['REQUEST_METHOD']!=='POST') json_err("Method not allowed",405);
$user_id = require_auth($pdo);
$b = read_json(); $id = intval($b['id'] ?? 0);
if ($id<=0) json_err("id required");

$pdo->beginTransaction();
try {
  $q = $pdo->prepare("SELECT user_id, status FROM orders WHERE id=? FOR UPDATE");
  $q->execute([$id]);
  $o = $q->fetch(); if(!$o || (int)$o['user_id'] !== $user_id) { $pdo->rollBack(); json_err("Not found",404); }

  if (!in_array($o['status'], ['pending','confirmed'], true)) { $pdo->rollBack(); json_err("Cannot cancel in current status", 400); }

  /* restock */
  $it = $pdo->prepare("SELECT product_id, quantity FROM order_items WHERE order_id=?");
  $it->execute([$id]);
  $add = $pdo->prepare("UPDATE products SET stock = stock + ? WHERE id=?");
  foreach ($it->fetchAll() as $row){ $add->execute([(int)$row['quantity'], $row['product_id']]); }

  $pdo->prepare("UPDATE orders SET status='cancelled' WHERE id=?")->execute([$id]);
  $pdo->prepare("INSERT INTO order_status_history (order_id,status,actor,actor_id,note) VALUES (?,?,?,?,?)")
      ->execute([$id,'cancelled','user',$user_id,'user cancel']);
  $pdo->commit();
  json_ok(["message"=>"cancelled"]);
} catch(Throwable $e){
  $pdo->rollBack(); json_err("Cancel failed: ".$e->getMessage(),500);
}
