<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$user_id = require_auth($pdo);
$b = read_json();
$id = intval($b['id'] ?? 0);
if ($id<=0) json_err("id required");

// kiểm tra quyền sở hữu
$own = $pdo->prepare("SELECT user_id FROM addresses WHERE id=?");
$own->execute([$id]);
if ((int)$own->fetchColumn() !== $user_id) json_err("Not found", 404);

$fields = ['full_name','phone','line1','line2','ward','district','province','postal_code','country','is_default'];
$set=[]; $args=[];
foreach ($fields as $f) {
  if (array_key_exists($f,$b)) {
    if ($f==='is_default') {
      $val = !empty($b[$f]) ? 1 : 0;
      $set[]="is_default=?"; $args[]=$val;
    } else {
      $val = trim((string)$b[$f]);
      $set[]="$f=?"; $args[] = ($val==='' && in_array($f,['line2','ward','postal_code'])) ? null : $val;
    }
  }
}
if (!$set) json_err("No fields to update");

// nếu set default=1, reset các địa chỉ khác
$pdo->beginTransaction();
try {
  $is_def = null;
  if (array_key_exists('is_default',$b)) { $is_def = !empty($b['is_default']) ? 1 : 0; }
  if ($is_def === 1) {
    $pdo->prepare("UPDATE addresses SET is_default=0 WHERE user_id=?")->execute([$user_id]);
  }
  $args[] = $id;
  $pdo->prepare("UPDATE addresses SET ".implode(", ",$set)." WHERE id=?")->execute($args);
  $pdo->commit();
  json_ok(["message"=>"updated"]);
} catch(Throwable $e){
  $pdo->rollBack(); json_err("Update failed: ".$e->getMessage(),500);
}
