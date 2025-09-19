<?php
function json_ok($data=[], $code=200){
  http_response_code($code);
  echo json_encode(["ok"=>true, "data"=>$data], JSON_UNESCAPED_UNICODE);
  exit;
}
function json_err($msg, $code=400){
  http_response_code($code);
  echo json_encode(["ok"=>false, "error"=>$msg], JSON_UNESCAPED_UNICODE);
  exit;
}
function read_json(){
  $raw = file_get_contents("php://input");
  return $raw ? (json_decode($raw, true) ?? []) : [];
}
function make_token(){
  return bin2hex(random_bytes(32)); // 64 hex
}
function require_auth(PDO $pdo){
  $hdr = $_SERVER['HTTP_AUTHORIZATION'] ?? '';
  if (!preg_match('/^Bearer\s+([A-Fa-f0-9]{64})$/', $hdr, $m)) {
    json_err("Missing/invalid Authorization header", 401);
  }
  $token = $m[1];
  $q = $pdo->prepare("SELECT user_id FROM auth_tokens WHERE token=? AND expires_at>NOW()");
  $q->execute([$token]);
  $row = $q->fetch();
  if (!$row) json_err("Token expired or invalid", 401);
  return (int)$row['user_id'];
}
function require_admin(PDO $pdo, int $user_id){
  $q = $pdo->prepare("SELECT role FROM users WHERE id=?");
  $q->execute([$user_id]);
  if ($q->fetchColumn() !== 'admin') json_err("Permission denied", 403);
}
