<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$id = intval($_GET['id'] ?? 0);
if ($id <= 0) json_err("id required");

$sql = "SELECT p.id, p.name, p.price, p.stock, p.image_url, p.description,
               c.id AS category_id, c.name AS category_name, c.slug AS category_slug,
               p.created_at
        FROM products p
        LEFT JOIN categories c ON c.id = p.category_id
        WHERE p.id = ?";
$stmt = $pdo->prepare($sql);
$stmt->execute([$id]);
$prod = $stmt->fetch();

if (!$prod) json_err("Product not found", 404);

json_ok($prod);
