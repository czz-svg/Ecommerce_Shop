<?php
// api/login.php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$body = read_json();
$email    = trim($body['email'] ?? '');
$password = $body['password'] ?? '';
if ($email === '' || $password === '') json_err("Thiếu email/password");

$stmt = $pdo->prepare("SELECT id, password_hash, full_name, role FROM users WHERE email=? LIMIT 1");
$stmt->execute([$email]);
$user = $stmt->fetch();

if (!$user || !password_verify($password, $user['password_hash'])) {
  json_err("Sai email hoặc mật khẩu", 401);
}

// tạo token (hiệu lực 7 ngày)
$token = make_token();
$expiresAt = (new DateTime('+7 days'))->format('Y-m-d H:i:s');
$ins = $pdo->prepare("INSERT INTO auth_tokens (token, user_id, expires_at) VALUES (?,?,?)");
$ins->execute([$token, $user['id'], $expiresAt]);

json_ok([
  "token" => $token,
  "user"  => [
    "id" => intval($user['id']),
    "full_name" => $user['full_name'],
    "email" => $email,
    "role" => $user['role']
  ],
  "expires_at" => $expiresAt
]);
