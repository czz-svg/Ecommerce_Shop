<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$user_id = require_auth($pdo);
$b = read_json();

$full_name = trim($b['full_name'] ?? '');
$phone     = trim($b['phone'] ?? '');
$line1     = trim($b['line1'] ?? '');
$line2     = trim($b['line2'] ?? '');
$ward      = trim($b['ward'] ?? '');
$district  = trim($b['district'] ?? '');
$province  = trim($b['province'] ?? '');
$postal    = trim($b['postal_code'] ?? '');
$country   = trim($b['country'] ?? 'Vietnam');
$is_default= !empty($b['is_default']) ? 1 : 0;

if ($full_name==='' || $phone==='' || $line1==='' || $district==='' || $province==='') {
  json_err("Missing required fields");
}
if (!preg_match('/^[0-9()+\-\s]{6,20}$/', $phone)) json_err("Invalid phone");

$pdo->beginTransaction();
try {
  if ($is_default) {
    $pdo->prepare("UPDATE addresses SET is_default=0 WHERE user_id=?")->execute([$user_id]);
  } else {
    // nếu user chưa có địa chỉ nào thì ép địa chỉ đầu tiên là default
    $cnt = $pdo->prepare("SELECT COUNT(*) FROM addresses WHERE user_id=?");
    $cnt->execute([$user_id]);
    if ((int)$cnt->fetchColumn() === 0) $is_default = 1;
  }

  $ins = $pdo->prepare("INSERT INTO addresses
    (user_id, full_name, phone, line1, line2, ward, district, province, postal_code, country, is_default)
    VALUES (?,?,?,?,?,?,?,?,?,?,?)");
  $ins->execute([$user_id, $full_name, $phone, $line1, $line2 ?: null, $ward ?: null, $district, $province, $postal ?: null, $country ?: 'Vietnam', $is_default]);

  $pdo->commit();
  json_ok(["id"=>$pdo->lastInsertId()]);
} catch(Throwable $e){
  $pdo->rollBack();
  json_err("Create failed: ".$e->getMessage(), 500);
}
