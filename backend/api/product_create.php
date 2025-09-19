<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$user_id = require_auth($pdo);
// kiểm tra vai trò
$role = $pdo->prepare("SELECT role FROM users WHERE id=?");
$role->execute([$user_id]);
if ($role->fetchColumn() !== 'admin') json_err("Permission denied", 403);

$body = read_json();
$name = trim($body['name'] ?? '');
$price = floatval($body['price'] ?? 0);
$stock = intval($body['stock'] ?? 0);
$image_url = trim($body['image_url'] ?? '');
$description = trim($body['description'] ?? '');
$category_slug = trim($body['category_slug'] ?? '');

if ($name==='' || $price<=0 || $category_slug==='') json_err("Missing fields name/price/category_slug");
$cat = $pdo->prepare("SELECT id FROM categories WHERE slug=?");
$cat->execute([$category_slug]);
$catId = $cat->fetchColumn();
if (!$catId) json_err("Category not found", 404);

$ins = $pdo->prepare("INSERT INTO products (name, price, stock, image_url, description, category_id)
                      VALUES (?,?,?,?,?,?)");
$ins->execute([$name, $price, $stock, $image_url, $description, $catId]);

json_ok(["id"=>$pdo->lastInsertId(), "message"=>"Created"]);
