<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$user_id = require_auth($pdo);
$page = max(1, intval($_GET['page'] ?? 1));
$limit = max(1, min(30, intval($_GET['limit'] ?? 10)));
$off = ($page-1)*$limit;

$c = $pdo->prepare("SELECT COUNT(*) FROM orders WHERE user_id=?");
$c->execute([$user_id]);
$total = (int)$c->fetchColumn(); $pages = max(1, (int)ceil($total/$limit));

$os = $pdo->prepare("SELECT id,status,total,subtotal,shipping,created_at FROM orders WHERE user_id=? ORDER BY id DESC LIMIT $limit OFFSET $off");
$os->execute([$user_id]);
$orders = $os->fetchAll();

/* kèm vài item minh hoạ (tối đa 3) */
$it = $pdo->prepare("SELECT product_id,name,price,quantity FROM order_items WHERE order_id=? LIMIT 3");
foreach ($orders as &$o){ $it->execute([$o['id']]); $o['items'] = $it->fetchAll(); }

json_ok(["items"=>$orders, "pagination"=>["page"=>$page,"pages"=>$pages,"total"=>$total]]);
