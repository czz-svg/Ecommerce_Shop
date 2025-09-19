<?php
// api/logout.php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$hdr = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
if (preg_match('/^Bearer\s+([A-Fa-f0-9]{64})$/', $hdr, $m)) {
  $del = $pdo->prepare("DELETE FROM auth_tokens WHERE token=?");
  $del->execute([$m[1]]);
}
json_ok(["message" => "Đã đăng xuất"]);
