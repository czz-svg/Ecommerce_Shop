<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$user_id = require_auth($pdo);
$id = intval($_GET['id'] ?? 0);
if ($id<=0) json_err("id required");

$h = $pdo->prepare("SELECT * FROM orders WHERE id=? AND user_id=?");
$h->execute([$id,$user_id]);
$ord = $h->fetch(); if(!$ord) json_err("Not found",404);

$it = $pdo->prepare("SELECT product_id,name,price,quantity FROM order_items WHERE order_id=?");
$it->execute([$id]); $items = $it->fetchAll();

$log = $pdo->prepare("SELECT status,actor,actor_id,note,created_at FROM order_status_history WHERE order_id=? ORDER BY id ASC");
$log->execute([$id]); $hist = $log->fetchAll();

json_ok(["order"=>$ord,"items"=>$items,"history"=>$hist]);
