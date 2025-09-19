<?php
// api/register.php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$body = read_json();
$full_name = trim($body['full_name'] ?? '');
$email     = trim($body['email'] ?? '');
$password  = $body['password'] ?? '';

if ($full_name === '' || $email === '' || $password === '') {
  json_err("Vui lòng nhập đầy đủ full_name, email, password");
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
  json_err("Email không hợp lệ");
}

try {
  // check tồn tại
  $stmt = $pdo->prepare("SELECT id FROM users WHERE email=? LIMIT 1");
  $stmt->execute([$email]);
  if ($stmt->fetch()) json_err("Email đã tồn tại", 409);

  $hash = password_hash($password, PASSWORD_DEFAULT);
  $stmt = $pdo->prepare("INSERT INTO users (full_name, email, password_hash) VALUES (?,?,?)");
  $stmt->execute([$full_name, $email, $hash]);

  json_ok(["message" => "Đăng ký thành công"]);
} catch (Exception $e) {
  json_err("Lỗi đăng ký: ".$e->getMessage(), 500);
}