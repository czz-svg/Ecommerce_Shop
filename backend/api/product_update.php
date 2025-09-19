<?php
require __DIR__.'/config.php';
require __DIR__.'/helpers.php';

$user_id = require_auth($pdo);
$role = $pdo->prepare("SELECT role FROM users WHERE id=?");
$role->execute([$user_id]);
if ($role->fetchColumn() !== 'admin') json_err("Permission denied", 403);

$b  = read_json();
$id = intval($b['id'] ?? 0);
if ($id <= 0) json_err("id required");

$set=[]; $args=[];
if (array_key_exists('name',$b))       { $v=trim($b['name']); if($v==='') json_err("name required"); $set[]="name=?";        $args[]=$v; }
if (array_key_exists('price',$b))      { $v=(float)$b['price']; if($v<=0) json_err("price>0");       $set[]="price=?";       $args[]=$v; }
if (array_key_exists('stock',$b))      { $v=max(0,(int)$b['stock']);                                  $set[]="stock=?";       $args[]=$v; }
if (array_key_exists('image_url',$b))  { $v=trim($b['image_url']);                                    $set[]="image_url=?";   $args[]=$v; }
if (array_key_exists('description',$b)){ $v=trim($b['description']);                                  $set[]="description=?"; $args[]=$v; }
if (array_key_exists('category_slug',$b)){
  $slug = trim($b['category_slug']);
  $c = $pdo->prepare("SELECT id FROM categories WHERE slug=?"); $c->execute([$slug]);
  $cid = $c->fetchColumn(); if(!$cid) json_err("Category not found",404);
  $set[]="category_id=?"; $args[]=$cid;
}
if (!$set) json_err("No fields to update");

$args[] = $id;
$pdo->prepare("UPDATE products SET ".implode(", ",$set)." WHERE id=?")->execute($args);

$g = $pdo->prepare("SELECT p.id,p.name,p.price,p.stock,p.image_url,p.description,p.created_at,
                           c.slug AS category_slug,c.name AS category_name
                    FROM products p LEFT JOIN categories c ON c.id=p.category_id WHERE p.id=?");
$g->execute([$id]);
$prod = $g->fetch(); if(!$prod) json_err("Product not found",404);
json_ok($prod);
