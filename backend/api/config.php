<?php
header("Content-Type: application/json; charset=utf-8");

/* CORS cho Vite 5173 */
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowed = ['http://localhost:5173', 'http://127.0.0.1:5173'];
if (in_array($origin, $allowed)) {
  header("Access-Control-Allow-Origin: $origin");
  header("Access-Control-Allow-Credentials: true");
}
header("Access-Control-Allow-Headers: Content-Type, Authorization");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS, DELETE");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') exit;

/* Bắt mọi loại lỗi -> JSON (kể cả fatal) */
ini_set('display_errors', 0);
ini_set('log_errors', 1);
error_reporting(E_ALL);
set_error_handler(function($sev, $msg, $file, $line){
  http_response_code(500);
  echo json_encode(["ok"=>false,"error"=>"PHP error","detail"=>"$msg at $file:$line"]);
  exit;
});
set_exception_handler(function($e){
  http_response_code(500);
  echo json_encode(["ok"=>false,"error"=>"Exception","detail"=>$e->getMessage()]);
  exit;
});
register_shutdown_function(function(){
  $e = error_get_last();
  if ($e && in_array($e['type'], [E_ERROR,E_PARSE,E_CORE_ERROR,E_COMPILE_ERROR])) {
    http_response_code(500);
    echo json_encode(["ok"=>false,"error"=>"Fatal error","detail"=>$e['message']." at ".$e['file'].":".$e['line']]);
  }
});

/* Kết nối DB */
$DB_HOST = "127.0.0.1";
$DB_NAME = "ecommerce_shop";
$DB_USER = "root";
$DB_PASS = "co123456"; // sửa theo máy sếp

try {
  $pdo = new PDO("mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4",
    $DB_USER, $DB_PASS, [
      PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
      PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
} catch (PDOException $e) {
  http_response_code(500);
  echo json_encode(["ok"=>false,"error"=>"DB connect failed","detail"=>$e->getMessage()]);
  exit;
}
