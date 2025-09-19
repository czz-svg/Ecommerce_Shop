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
  if ($o['status'] !== 'confirmed') { $pdo->rollBack(); json_err("Only confirmed orders can be completed by user",400); }

  $pdo->prepare("UPDATE orders SET status='completed' WHERE id=?")->execute([$id]);
  $pdo->prepare("INSERT INTO order_status_history (order_id,status,actor,actor_id,note) VALUES (?,?,?,?,?)")
      ->execute([$id,'completed','user',$user_id,'received']);
  $pdo->commit();
  json_ok(["message"=>"completed"]);
} catch(Throwable $e){
  $pdo->rollBack(); json_err("Failed: ".$e->getMessage(),500);
}
