<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$admin_id = require_auth($pdo); 
require_admin($pdo, $admin_id);

$id = intval($_GET['id'] ?? 0);
if ($id <= 0) json_err("id required");

$h = $pdo->prepare("SELECT o.*, u.full_name AS user_name, u.email AS user_email
                    FROM orders o JOIN users u ON u.id=o.user_id
                    WHERE o.id=?");
$h->execute([$id]);
$ord = $h->fetch();
if (!$ord) json_err("Not found", 404);

$it = $pdo->prepare("SELECT oi.product_id, oi.name, oi.price, oi.quantity, 
                            p.image_url, p.stock
                     FROM order_items oi
                     LEFT JOIN products p ON p.id = oi.product_id
                     WHERE oi.order_id=?");
$it->execute([$id]);
$items = $it->fetchAll();

$log = $pdo->prepare("SELECT status,actor,actor_id,note,created_at
                      FROM order_status_history
                      WHERE order_id=? ORDER BY id ASC");
$log->execute([$id]);
$hist = $log->fetchAll();

json_ok(["order"=>$ord, "items"=>$items, "history"=>$hist]);
