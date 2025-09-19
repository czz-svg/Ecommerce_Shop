<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

if ($_SERVER['REQUEST_METHOD']!=='POST') json_err("Method not allowed", 405);
$user_id = require_auth($pdo);
$b = read_json();
$address_id = intval($b['address_id'] ?? 0);
if ($address_id<=0) json_err("address_id required");

/* Lấy địa chỉ & xác minh sở hữu */
$as = $pdo->prepare("SELECT full_name,phone,line1,line2,ward,district,province,postal_code,country
                     FROM addresses WHERE id=? AND user_id=?");
$as->execute([$address_id,$user_id]);
$addr = $as->fetch(); if (!$addr) json_err("Address not found", 404);

/* Lấy giỏ */
$cs = $pdo->prepare("SELECT c.product_id, c.quantity, p.name, p.price, p.stock
                     FROM cart c JOIN products p ON p.id=c.product_id
                     WHERE c.user_id=?");
$cs->execute([$user_id]);
$cart = $cs->fetchAll();
if (!$cart) json_err("Cart is empty", 400);

/* Kiểm tồn kho */
foreach ($cart as $it){
  if ((int)$it['quantity'] <= 0) json_err("Invalid cart qty", 400);
  if ((int)$it['stock'] < (int)$it['quantity'])
    json_err("Insufficient stock for product #".$it['product_id'], 409);
}

$pdo->beginTransaction();
try {
  /* Tạo đơn */
  $subtotal = 0.0;
  foreach ($cart as $it) $subtotal += (float)$it['price'] * (int)$it['quantity'];
  $shipping = 0.0; // COD miễn phí ship (demo)
  $total = $subtotal + $shipping;

  $ins = $pdo->prepare("INSERT INTO orders
    (user_id,status,ship_full_name,ship_phone,ship_line1,ship_line2,ship_ward,ship_district,ship_province,ship_postal_code,ship_country,subtotal,shipping,total)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
  $ins->execute([
    $user_id,'pending',$addr['full_name'],$addr['phone'],$addr['line1'],$addr['line2'],$addr['ward'],
    $addr['district'],$addr['province'],$addr['postal_code'],$addr['country']?:'Vietnam',$subtotal,$shipping,$total
  ]);
  $order_id = (int)$pdo->lastInsertId();

  /* Ghi chi tiết + trừ tồn kho (khóa lạc quan) */
  $oi = $pdo->prepare("INSERT INTO order_items (order_id, product_id, name, price, quantity) VALUES (?,?,?,?,?)");
  $dec = $pdo->prepare("UPDATE products SET stock = stock - ? WHERE id=? AND stock >= ?");
  foreach ($cart as $it){
    $oi->execute([$order_id, $it['product_id'], $it['name'], $it['price'], $it['quantity']]);
    $dec->execute([(int)$it['quantity'], $it['product_id'], (int)$it['quantity']]);
    if ($dec->rowCount()===0) throw new Exception("Race: stock changed for product ".$it['product_id']);
  }

  /* Xoá giỏ của user */
  $pdo->prepare("DELETE FROM cart WHERE user_id=?")->execute([$user_id]);

  /* Log trạng thái */
  $pdo->prepare("INSERT INTO order_status_history (order_id,status,actor,actor_id,note) VALUES (?,?,?,?,?)")
      ->execute([$order_id,'pending','user',$user_id,'create']);

  $pdo->commit();
  json_ok(["order_id"=>$order_id, "total"=>$total]);
} catch(Throwable $e){
  $pdo->rollBack();
  json_err("Create order failed: ".$e->getMessage(), 500);
}
