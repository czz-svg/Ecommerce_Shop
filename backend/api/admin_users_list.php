<?php
require __DIR__."/helpers.php";
require __DIR__."/config.php";

$user_id = require_auth($pdo); require_admin($pdo, $user_id);

$page=max(1,intval($_GET['page']??1));
$limit=max(1,min(50,intval($_GET['limit']??20)));
$offset=($page-1)*$limit;
$q = trim($_GET['q'] ?? '');

$where = [];
$params = [];
$where[] = "(role = ?)";
$params[] ="user";

if($q){
    $where[] = "(full_name LIKE ? OR phone LIKE ?)";
    $params[] = "%$q%";
    $params[] = "%$q%";
}
$whereSql = $where ? ("WHERE ".implode(" AND ", $where)) : "";

$total = $pdo->prepare("SELECT COUNT(*) AS c FROM users $whereSql; ");
$total->execute($params);
$count = (int)$total->fetch()['c'];



$u = $pdo->prepare("SELECT id, full_name , gender, phone, birthdate, email FROM users
    $whereSql
 ORDER BY full_name
 LIMIT $limit OFFSET $offset");
 $u->execute($params);

json_ok([
    "items"=>$u->fetchAll(),
    "pagination"=>[
        "page"=>$page,
        "limit"=>$limit,
        "total"=>$count,
        "pages"=>(int)ceil($count/$limit)
    ]
]);

