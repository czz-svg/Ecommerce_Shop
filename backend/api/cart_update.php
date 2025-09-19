<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') { json_err("Method not allowed", 405); }

$user_id = require_auth($pdo);
$body = read_json();
$product_id = intval($body['product_id'] ?? 0);
$quantity   = intval($body['quantity'] ?? -1); // -1 coi như invalid

if ($product_id <= 0 || $quantity < 0) json_err("product_id and non-negative quantity required");

// Lấy stock & check tồn tại sản phẩm
$st = $pdo->prepare("SELECT id, stock FROM products WHERE id=?");
$st->execute([$product_id]);
$prod = $st->fetch();
if (!$prod) json_err("Product not found", 404);

// Giới hạn theo stock và trần 999
$qty = min($quantity, max(0, (int)$prod['stock']), 999);
//ấn quatity về 0 hoặc hết hàng stock =0 thì xóa sp khỏi cart
if ($qty === 0) {
  $del = $pdo->prepare("DELETE FROM cart WHERE user_id=? AND product_id=?");
  $del->execute([$user_id, $product_id]);
} else {
  // set số lượng CHÍNH XÁC (không cộng dồn)
  $up = $pdo->prepare(
    "INSERT INTO cart (user_id, product_id, quantity) VALUES (?,?,?)
     ON DUPLICATE KEY UPDATE quantity=VALUES(quantity)"
  );
  $up->execute([$user_id, $product_id, $qty]);
}

// Trả lại giỏ hiện tại (để FE cập nhật ngay)
$sql = "SELECT c.product_id, c.quantity, p.name, p.price, p.image_url, p.stock
        FROM cart c JOIN products p ON p.id=c.product_id
        WHERE c.user_id=? ORDER BY c.created_at DESC";
$g = $pdo->prepare($sql); $g->execute([$user_id]);
$items = $g->fetchAll();

$total = 0; foreach ($items as $it) { $total += (float)$it['price'] * (int)$it['quantity']; }

json_ok(["items"=>$items, "total"=>round($total,2)]);
