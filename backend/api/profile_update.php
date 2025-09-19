<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') json_err("Method not allowed", 405);

$user_id = require_auth($pdo);
$b = read_json();

$full_name = isset($b['full_name']) ? trim($b['full_name']) : null;
$gender    = isset($b['gender']) ? trim($b['gender']) : null;    // male|female|other|null
$phone     = isset($b['phone']) ? trim($b['phone']) : null;
$birthdate = isset($b['birthdate']) ? trim($b['birthdate']) : null; // 'YYYY-MM-DD' hoặc ''

$set = [];
$args = [];

if ($full_name !== null) {
  if ($full_name === '') json_err("full_name required");
  $len = function_exists('mb_strlen') ? mb_strlen($full_name,'UTF-8') : strlen($full_name);
  if ($len > 100) json_err("full_name too long (<=100)");
  $set[] = "full_name=?"; $args[] = $full_name;
}

if ($gender !== null) {
  if ($gender === '') { $set[]="gender=NULL"; }
  else {
    $allowed = ['male','female','other'];
    if (!in_array($gender, $allowed, true)) json_err("Invalid gender");
    $set[] = "gender=?"; $args[] = $gender;
  }
}

if ($phone !== null) {
  if ($phone === '') { $set[]="phone=NULL"; }
  else {
    if (!preg_match('/^[0-9()+\-\s]{6,20}$/', $phone)) json_err("Invalid phone");
    $set[] = "phone=?"; $args[] = $phone;
  }
}

if ($birthdate !== null) {
  if ($birthdate === '') { $set[]="birthdate=NULL"; }
  else {
    $d = DateTime::createFromFormat('Y-m-d', $birthdate);
    $ok = $d && $d->format('Y-m-d') === $birthdate;
    if (!$ok) json_err("Invalid birthdate format (YYYY-MM-DD)");
    $set[] = "birthdate=?"; $args[] = $birthdate;
  }
}

if (!$set) json_err("No fields to update");

$args[] = $user_id;
$sql = "UPDATE users SET ".implode(", ", $set)." WHERE id=?";
$pdo->prepare($sql)->execute($args);

$stm = $pdo->prepare("SELECT id, full_name, email, role, gender, phone, birthdate, created_at FROM users WHERE id=?");
$stm->execute([$user_id]);
json_ok($stm->fetch());
