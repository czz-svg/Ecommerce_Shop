<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$user_id = require_auth($pdo);
$role = $pdo->prepare("SELECT role FROM users WHERE id=?");
$role->execute([$user_id]);
if ($role->fetchColumn() !== 'admin') json_err("Permission denied", 403);

$page  = max(1, intval($_GET['page'] ?? 1));
$limit = max(1, min(50, intval($_GET['limit'] ?? 20)));
$off   = ($page-1)*$limit;
$q     = trim($_GET['q'] ?? '');
$slug  = trim($_GET['category_slug'] ?? '');

$where = [];
$args  = [];
if ($q !== '') { $where[]="(p.name LIKE ? OR p.description LIKE ?)"; $args[]="%$q%"; $args[]="%$q%"; }
if ($slug !== '') { $where[]="c.slug=?"; $args[]=$slug; }
$W = $where ? ("WHERE ".implode(" AND ", $where)) : "";

$c = $pdo->prepare("SELECT COUNT(*) FROM products p LEFT JOIN categories c ON c.id=p.category_id $W");
$c->execute($args);
$total = (int)$c->fetchColumn();
$pages = max(1, (int)ceil($total / $limit));

$sql = "SELECT p.id, p.name, p.price, p.stock, p.image_url, p.description, p.created_at,
               c.slug AS category_slug, c.name AS category_name
        FROM products p
        LEFT JOIN categories c ON c.id=p.category_id
        $W
        ORDER BY p.created_at DESC, p.id DESC
        LIMIT $limit OFFSET $off";
$st = $pdo->prepare($sql); $st->execute($args);
json_ok(["items"=>$st->fetchAll(), "pagination"=>["page"=>$page,"pages"=>$pages,"total"=>$total,"limit"=>$limit]]);