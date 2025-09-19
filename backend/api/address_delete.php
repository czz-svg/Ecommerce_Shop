<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$user_id = require_auth($pdo);

if ($_SERVER['REQUEST_METHOD']==='DELETE') { parse_str($_SERVER['QUERY_STRING'] ?? '', $q); $id=intval($q['id'] ?? 0); }
else { $b=read_json(); $id=intval($b['id'] ?? 0); }
if ($id<=0) json_err("id required");

// chỉ xoá địa chỉ của chính user
$own = $pdo->prepare("SELECT user_id, is_default FROM addresses WHERE id=?");
$own->execute([$id]);
$row = $own->fetch();
if (!$row || (int)$row['user_id'] !== $user_id) json_err("Not found",404);

$pdo->beginTransaction();
try {
  $pdo->prepare("DELETE FROM addresses WHERE id=?")->execute([$id]);

  // nếu xoá default, đặt 1 địa chỉ còn lại làm default
  if ((int)$row['is_default'] === 1) {
    $res = $pdo->prepare("SELECT id FROM addresses WHERE user_id=? ORDER BY created_at DESC LIMIT 1");
    $res->execute([$user_id]);
    $next = $res->fetchColumn();
    if ($next) $pdo->prepare("UPDATE addresses SET is_default=1 WHERE id=?")->execute([$next]);
  }
  $pdo->commit();
  json_ok(["message"=>"deleted"]);
} catch(Throwable $e){
  $pdo->rollBack(); json_err("Delete failed: ".$e->getMessage(),500);
}
