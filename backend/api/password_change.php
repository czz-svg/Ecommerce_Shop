<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$user_id = require_auth($pdo);
$body = read_json();

$current = $body['current_password'] ?? '';
$new     = $body['new_password'] ?? '';

if ($current === '' || $new === '') json_err("current_password & new_password required");
if (strlen($new) < 6) json_err("new_password must be at least 6 chars");

// lấy hash hiện tại
$stm = $pdo->prepare("SELECT password_hash FROM users WHERE id=?");
$stm->execute([$user_id]);
$row = $stm->fetch();
if (!$row) json_err("User not found", 404);

// verify mật khẩu cũ
if (!password_verify($current, $row['password_hash'])) {
  json_err("Current password incorrect", 401);
}

// cập nhật mật khẩu mới
$newHash = password_hash($new, PASSWORD_DEFAULT);
$upd = $pdo->prepare("UPDATE users SET password_hash=? WHERE id=?");
$upd->execute([$newHash, $user_id]);

// rotate token: xoá token cũ, phát hành token mới (đăng nhập tiếp tục)
$pdo->prepare("DELETE FROM auth_tokens WHERE user_id=?")->execute([$user_id]);
$token = make_token();
$expiresAt = (new DateTime('+7 days'))->format('Y-m-d H:i:s');
$pdo->prepare("INSERT INTO auth_tokens (token, user_id, expires_at) VALUES (?,?,?)")
    ->execute([$token, $user_id, $expiresAt]);

json_ok([
  "message" => "Password changed",
  "token" => $token,
  "expires_at" => $expiresAt
]);
