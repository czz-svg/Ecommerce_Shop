async function requestJson(input, init) {
  const res = await fetch(input, init);
  const text = await res.text();
  try { return JSON.parse(text); }
  catch {
    return { ok:false, status: res.status, error: "Non-JSON from server", detail: text };
  }
}

const BASE = "http://127.0.0.1:8000/api";

export async function registerUser(data){
  const res = await fetch(`${BASE}/register.php`,{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify(data)
  });
  return res.json();
}

export async function loginUser(data){
  const res = await fetch(`${BASE}/login.php`,{
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify(data)
  });
  return res.json();
}
///-----------------------------------products
export async function fetchProducts({ page=1, limit=12, q="", category_id="", category_slug="" } = {}){
  const u = new URL(`${BASE}/products_list.php`);
  u.searchParams.set("page", page); //?page=...
  u.searchParams.set("limit", limit);
  if(q) u.searchParams.set("q", q);
  if(category_id) u.searchParams.set("category_id", category_id);
  if(category_slug) u.searchParams.set("category_slug", category_slug);
  const res = await fetch(u.toString());
  return res.json();
}
export async function fetchProduct(id){
  const res = await fetch(`${BASE}/product_get.php?id=${id}`);
  return res.json();
}

export async function addToCart({ product_id, quantity=1 }){
  const token = localStorage.getItem("token");
  const res = await fetch(`${BASE}/cart_add.php`,{
    method:"POST",
    headers:{
      "Content-Type":"application/json",
      "Authorization": `Bearer ${token||""}`
    },
    body: JSON.stringify({ product_id, quantity })
  }); return res.json();
}

export async function getCart(){
  const token = localStorage.getItem("token");
  const res = await fetch(`${BASE}/cart_get.php`,{
    headers:{ "Authorization": `Bearer ${token||""}` }
  }); return res.json();
}

export async function removeFromCart(product_id){
  const token = localStorage.getItem("token");
  const res = await fetch(`${BASE}/cart_remove.php?product_id=${product_id}`,{
    method:"DELETE",
    headers:{ "Authorization": `Bearer ${token||""}` }
  }); return res.json();
}
export async function updateCart({ product_id, quantity }) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${BASE}/cart_update.php`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token || ""}`
    },
    body: JSON.stringify({ product_id, quantity })
  });
  const text = await res.text();
  try { return JSON.parse(text); }
  catch { return { ok:false, status:res.status, error:"Non-JSON from server", detail:text.slice(0,300) }; }
}

//-----------------account-------------

export async function fetchProfile(){
  const token = localStorage.getItem("token");
  return requestJson(`${BASE}/profile_get.php`, {
    headers: { "Authorization": `Bearer ${token||""}` }
  });
}

export async function updateProfile(payload){
  const token = localStorage.getItem("token");
  return requestJson(`${BASE}/profile_update.php`, {
    method:"POST",
    headers: { "Content-Type":"application/json", "Authorization": `Bearer ${token||""}` },
    body: JSON.stringify(payload)
  });
}

export async function changePassword({ current_password, new_password }) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${BASE}/password_change.php`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token || ""}`,
    },
    body: JSON.stringify({ current_password, new_password }),
  });
  return res.json();
}

//--address
export async function listAddresses(){
  const token = localStorage.getItem("token");
  return requestJson(`${BASE}/address_list.php`, {
    headers: { "Authorization": `Bearer ${token || ""}` }
  });
}
export async function createAddress(payload){
  const token = localStorage.getItem("token");
  return requestJson(`${BASE}/address_create.php`, {
    method:"POST",
    headers:{ "Content-Type":"application/json", "Authorization":`Bearer ${token||""}` },
    body: JSON.stringify(payload)
  });
}
export async function updateAddress(payload){
  const token = localStorage.getItem("token");
  return requestJson(`${BASE}/address_update.php`, {
    method:"POST",
    headers:{ "Content-Type":"application/json", "Authorization":`Bearer ${token||""}` },
    body: JSON.stringify(payload)
  });
}
export async function deleteAddress(id){
  const token = localStorage.getItem("token");
  return requestJson(`${BASE}/address_delete.php?id=${id}`, {
    method:"DELETE",
    headers:{ "Authorization": `Bearer ${token||""}` }
  });
}

//-------------------------- Wishlist---------------
export async function listSaved({ with_products=false } = {}){
  const token = localStorage.getItem("token");
  const url = `${BASE}/saved_list.php${with_products ? '?with_products=1' : ''}`;
  return requestJson(url, { headers:{ "Authorization": `Bearer ${token||""}` } });
}
export async function saveProduct(product_id){
  const token = localStorage.getItem("token");
  return requestJson(`${BASE}/saved_add.php`, {
    method:"POST",
    headers:{ "Content-Type":"application/json", "Authorization": `Bearer ${token||""}` },
    body: JSON.stringify({ product_id })
  });
}
export async function unsaveProduct(product_id){
  const token = localStorage.getItem("token");
  return requestJson(`${BASE}/saved_remove.php?product_id=${product_id}`, {
    method:"DELETE",
    headers:{ "Authorization": `Bearer ${token||""}` }
  });
}

//--------------------------admin------
export async function createProduct(payload){
  const token = localStorage.getItem("token");
  const res = await fetch(`${BASE}/product_create.php`, {
    method:"POST",
    headers:{
      "Content-Type":"application/json",
      "Authorization": `Bearer ${token || ""}`
    },
    body: JSON.stringify(payload)
  });
  const text = await res.text();
  try { return JSON.parse(text); }
  catch { return { ok:false, status:res.status, error:"Non-JSON from server", detail:text.slice(0,300) }; }
}

export async function adminListProducts({ page=1, limit=20, q="", category_slug="" } = {}) {
  const token = localStorage.getItem("token");
  const url = new URL(`${BASE}/admin_products_list.php`);
  url.searchParams.set("page", page);
  url.searchParams.set("limit", limit);
  if (q) url.searchParams.set("q", q);
  if (category_slug) url.searchParams.set("category_slug", category_slug);
  return requestJson(url.toString(), { headers:{ "Authorization": `Bearer ${token||""}` } });
}

export async function adminListUsers({ page = 1, limit = 20, q = "" } = {}) {
  const token = localStorage.getItem("token");
  const url = new URL(`${BASE}/admin_users_list.php`);
  url.searchParams.set("page", page);
  url.searchParams.set("limit", limit);
  if (q) url.searchParams.set("q", q);

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${token || ""}` }
  });
  return res.json();
}

export async function adminDeleteUser(id) {
  const token = localStorage.getItem("token");
  const res = await fetch(`${BASE}/admin_user_delete.php`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token || ""}`,
    },
    body: JSON.stringify({ id }),
  });
  return res.json();
}

export async function adminUpdateProduct(payload){
  const token = localStorage.getItem("token");
  return requestJson(`${BASE}/product_update.php`, {
    method:"POST",
    headers:{ "Content-Type":"application/json", "Authorization":`Bearer ${token||""}` },
    body: JSON.stringify(payload)
  });
}

export async function adminDeleteProduct(id){
  const token = localStorage.getItem("token");
  return requestJson(`${BASE}/product_delete.php?id=${id}`, {
    method:"DELETE",
    headers:{ "Authorization": `Bearer ${token||""}` }
  });
}

//-----------------Order------

export async function createOrder({ address_id }){
  const token = localStorage.getItem("token");
  return requestJson(`${BASE}/order_create.php`, {
    method:"POST",
    headers:{ "Content-Type":"application/json", "Authorization":`Bearer ${token||""}` },
    body: JSON.stringify({ address_id })
  });
}
export async function listMyOrders({ page=1, limit=10 } = {}){
  const token = localStorage.getItem("token");
  const u = new URL(`${BASE}/orders_list.php`); u.searchParams.set('page',page); u.searchParams.set('limit',limit);
  return requestJson(u.toString(), { headers:{ "Authorization":`Bearer ${token||""}` }});
}
export async function getOrder(id){
  const token = localStorage.getItem("token");
  return requestJson(`${BASE}/order_detail.php?id=${id}`, { headers:{ "Authorization":`Bearer ${token||""}` }});
}
export async function userCancelOrder(id){
  const token = localStorage.getItem("token");
  return requestJson(`${BASE}/order_cancel_user.php`, {
    method:"POST",
    headers:{ "Content-Type":"application/json", "Authorization":`Bearer ${token||""}` },
    body: JSON.stringify({ id })
  });
}
export async function userReceivedOrder(id){
  const token = localStorage.getItem("token");
  return requestJson(`${BASE}/order_received_user.php`, {
    method:"POST",
    headers:{ "Content-Type":"application/json", "Authorization":`Bearer ${token||""}` },
    body: JSON.stringify({ id })
  });
}

/* Admin */
export async function adminListOrders({ page=1, limit=20, status="" } = {}){
  const token = localStorage.getItem("token");
  const u = new URL(`${BASE}/admin_orders_list.php`);
  u.searchParams.set('page',page); u.searchParams.set('limit',limit);
  if (status) u.searchParams.set('status',status);
  return requestJson(u.toString(), { headers:{ "Authorization":`Bearer ${token||""}` }});
}
export async function adminUpdateOrder({ id, action }){
  const token = localStorage.getItem("token");
  return requestJson(`${BASE}/admin_order_update.php`, {
    method:"POST",
    headers:{ "Content-Type":"application/json", "Authorization":`Bearer ${token||""}` },
    body: JSON.stringify({ id, action })
  });
}
export async function adminGetOrder(id){
  const token = localStorage.getItem("token");
  return requestJson(`${BASE}/admin_order_detail.php?id=${id}`, {
    headers:{ "Authorization": `Bearer ${token || ""}` }
  });
}