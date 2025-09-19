<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$user_id = require_auth($pdo);

$stm = $pdo->prepare("SELECT id, full_name, phone, line1, line2, ward, district, province, postal_code, country, is_default
                      FROM addresses WHERE user_id=? ORDER BY is_default DESC, created_at DESC");
$stm->execute([$user_id]);
json_ok(["items"=>$stm->fetchAll()]);