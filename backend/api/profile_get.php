<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$user_id = require_auth($pdo);

$stm = $pdo->prepare("SELECT id, full_name, email, role, gender, phone, birthdate, created_at
                      FROM users WHERE id=?");
$stm->execute([$user_id]);
$user = $stm->fetch();
if (!$user) json_err("User not found", 404);

json_ok($user);