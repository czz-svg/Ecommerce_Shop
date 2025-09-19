<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$page = max(1, intval($_GET['page'] ?? 1));
$limit = max(1, min(24, intval($_GET['limit'] ?? 12)));
$offset = ($page - 1) * $limit;

$q = trim($_GET['q'] ?? '');
$category_id = intval($_GET['category_id'] ?? 0);
$category_slug = trim($_GET['category_slug'] ?? ''); // ⬅️ mới

$where = [];
$params = [];

if ($q !== '') {
  $where[] = "(p.name LIKE ? OR p.description LIKE ?)";
  $params[] = "%$q%";
  $params[] = "%$q%";
}
if ($category_id > 0) {
  $where[] = "p.category_id = ?";
  $params[] = $category_id;
}
if ($category_slug !== '') {
  $where[] = "c.slug = ?";
  $params[] = $category_slug;
}

$whereSql = $where ? ("WHERE ".implode(" AND ", $where)) : "";

$total = $pdo->prepare("SELECT COUNT(*) AS c
                        FROM products p
                        LEFT JOIN categories c ON c.id = p.category_id
                        $whereSql");
$total->execute($params);
$count = (int)$total->fetch()['c'];

$sql = "SELECT p.id, p.name, p.price, p.stock, p.image_url, p.description,
               c.name AS category, c.slug AS category_slug
        FROM products p
        LEFT JOIN categories c ON c.id = p.category_id
        $whereSql
        ORDER BY p.created_at DESC
        LIMIT $limit OFFSET $offset";
$stmt = $pdo->prepare($sql);
$stmt->execute($params);
$items = $stmt->fetchAll();

json_ok([
  "items" => $items,
  "pagination" => [
    "page" => $page,
    "limit" => $limit,
    "total" => $count,
    "pages" => (int)ceil($count / $limit)
  ]
]);
