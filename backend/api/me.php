<?php
// api/me.php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$user_id = require_auth($pdo);
$stmt = $pdo->prepare("SELECT id, full_name, email, role, created_at FROM users WHERE id=?");
$stmt->execute([$user_id]);
$row = $stmt->fetch();
json_ok($row ?: []);
