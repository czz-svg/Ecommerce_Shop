<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$user_id = require_auth($pdo); require_admin($pdo, $user_id);

$page=max(1,intval($_GET['page']??1));
$limit=max(1,min(50,intval($_GET['limit']??20)));
$off=($page-1)*$limit;
$status = trim($_GET['status'] ?? ''); // pending|confirmed|cancelled|completed|''

$W=""; $args=[];
if ($status!==''){ $W="WHERE o.status=?"; $args[]=$status; }

$c = $pdo->prepare("SELECT COUNT(*) FROM orders o $W"); $c->execute($args);
$total=(int)$c->fetchColumn(); $pages=max(1,(int)ceil($total/$limit));

$sql = "SELECT o.id,o.user_id,o.status,o.total,o.created_at,u.full_name AS user_name,u.email
        FROM orders o JOIN users u ON u.id=o.user_id $W
        ORDER BY o.id DESC LIMIT $limit OFFSET $off";
$st = $pdo->prepare($sql); $st->execute($args);
$orders = $st->fetchAll();

json_ok(["items"=>$orders,"pagination"=>["page"=>$page,"pages"=>$pages,"total"=>$total]]);
