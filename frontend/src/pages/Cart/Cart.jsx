import { useEffect, useState } from "react";
import { getCart, removeFromCart } from "../../api";
import { updateCart } from "../../api";
import styles from "./Cart.module.css";
import { NavLink } from "react-router-dom";

export default function Cart(){
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [msg, setMsg] = useState("");
  const [pending, setPending] = useState(new Set()); // để disable controls theo item

  async function load(){
    const rs = await getCart();
    if(rs.ok){ setItems(rs.data.items); setTotal(rs.data.total); }
    else setMsg(rs.error || "Chưa đăng nhập");
  }
  useEffect(()=>{ load(); }, []);

  function showToast(t){ setMsg(t); setTimeout(()=>setMsg(""), 1200); }

  async function commitQty(id, qty){
    // chặn spam
    const s = new Set(pending); if (s.has(id)) return; s.add(id); setPending(s);

    const rs = await updateCart({ product_id: id, quantity: qty });
    if (rs.ok){
      setItems(rs.data.items);
      setTotal(rs.data.total);
      if (qty === 0) showToast("Đã xoá sản phẩm");
    } else {
      showToast(rs.error || rs.detail || "Lỗi");
    }
    s.delete(id); setPending(new Set(s));
  }

  function clamp(n, min, max){ return Math.max(min, Math.min(max, n)); }

  async function inc(it){ await commitQty(it.product_id, clamp(it.quantity + 1, 0, it.stock)); }
  async function dec(it){ await commitQty(it.product_id, clamp(it.quantity - 1, 0, it.stock)); }

  async function onInputChange(it, val){
    const n = parseInt(val, 10);
    if (Number.isNaN(n)) return;
    await commitQty(it.product_id, clamp(n, 0, it.stock));
  }

  async function handleRemove(id){
    const rs = await removeFromCart(id);
    if (rs.ok){ await load(); showToast("Đã xoá"); }
    else showToast(rs.error || "Lỗi");
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Your Cart</h1>

      {/* toast nổi, không làm nhảy layout */}
      {msg && <div className={styles.toastFixed}>{msg}</div>}

      {items.length===0 ? <p>Cart is empty.</p> : (
        <>
          <ul className={styles.list}>
            {items.map(it => (
              <li key={it.product_id} className={styles.item}>
                <img src={it.image_url} alt={it.name} />
                <div className={styles.info}>
                  <div className={styles.name}>{it.name}</div>
                  <div className={styles.sub}>${Number(it.price).toFixed(2)}</div>
                  <div className={styles.stockNote}>
                    {it.stock > 0 ? `In stock: ${it.stock}` : "Out of stock"}
                  </div>
                </div>

                <div className={styles.qtyBox}>
                  <button
                    className={styles.qtyBtn}
                    onClick={()=>dec(it)}
                    disabled={pending.has(it.product_id) || it.quantity<=0}
                    aria-label="Decrease"
                  >−</button>

                  <input
                    className={styles.qtyInput}
                    type="number"
                    min={0}
                    max={it.stock}
                    value={it.quantity}
                    onChange={e=>onInputChange(it, e.target.value)}
                    disabled={pending.has(it.product_id)}
                  />

                  <button
                    className={styles.qtyBtn}
                    onClick={()=>inc(it)}
                    disabled={pending.has(it.product_id) || it.quantity>=it.stock}
                    aria-label="Increase"
                  >+</button>
                </div>

                <button
                  onClick={()=>handleRemove(it.product_id)}
                  className={styles.remove}
                  disabled={pending.has(it.product_id)}
                >Remove</button>
              </li>
            ))}
          </ul>

          <div className={styles.footer}>
            <div className={styles.total}>Total: ${Number(total).toFixed(2)}</div>
            <NavLink to="/checkout" className={styles.checkout}>Checkout</NavLink>
          </div>
        </>
      )}
    </main>
  );
}
