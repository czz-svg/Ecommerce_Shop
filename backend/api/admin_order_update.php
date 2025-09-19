<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

if ($_SERVER['REQUEST_METHOD']!=='POST') json_err("Method not allowed",405);
$admin_id = require_auth($pdo); require_admin($pdo, $admin_id);

$b = read_json();
$id = intval($b['id'] ?? 0);
$action = trim($b['action'] ?? ''); // confirm|cancel|complete
if ($id<=0 || !in_array($action,['confirm','cancel','complete'],true)) json_err("id/action required");

$pdo->beginTransaction();
try{
  $q = $pdo->prepare("SELECT status FROM orders WHERE id=? FOR UPDATE"); $q->execute([$id]);
  $o = $q->fetch(); if(!$o) { $pdo->rollBack(); json_err("Order not found",404); }

  $from = $o['status']; $to = null;

  if ($action==='confirm'){
    if ($from!=='pending') { $pdo->rollBack(); json_err("Only pending can be confirmed",400); }
    $to='confirmed';
  } elseif ($action==='cancel'){
    if (!in_array($from,['pending','confirmed'],true)) { $pdo->rollBack(); json_err("Cannot cancel from status $from",400); }
    $to='cancelled';
    // restock
    $it = $pdo->prepare("SELECT product_id,quantity FROM order_items WHERE order_id=?");
    $it->execute([$id]);
    $add = $pdo->prepare("UPDATE products SET stock = stock + ? WHERE id=?");
    foreach ($it->fetchAll() as $row){ $add->execute([(int)$row['quantity'], $row['product_id']]); }
  } else { // complete
    if ($from!=='confirmed') { $pdo->rollBack(); json_err("Only confirmed can be completed",400); }
    $to='completed';
  }

  $pdo->prepare("UPDATE orders SET status=? WHERE id=?")->execute([$to,$id]);
  $pdo->prepare("INSERT INTO order_status_history (order_id,status,actor,actor_id,note) VALUES (?,?,?,?,?)")
      ->execute([$id,$to,'admin',$admin_id,$action]);

  $pdo->commit();
  json_ok(["message"=>"updated","status"=>$to]);
} catch(Throwable $e){
  $pdo->rollBack(); json_err("Update failed: ".$e->getMessage(),500);
}
