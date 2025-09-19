<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$admin_id = require_auth($pdo);
require_admin($pdo, $admin_id);  

$body = read_json();
$id = intval($body['id'] ?? 0);
if ($id <= 0) json_err("ID không hợp lệ", 422);


$st = $pdo->prepare("DELETE FROM users WHERE id = ? AND role = 'user' LIMIT 1");
$st->execute([$id]);

if ($st->rowCount() === 1) {
  json_ok(["id" => $id]);
} else {
  json_err("Không xoá được (không tồn tại hoặc không phải user)", 400);
}