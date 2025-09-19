import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext.jsx";
import { listAddresses, createOrder } from "../../api";
import { getCart } from "../../api";
import styles from "./Checkout.module.css";

export default function Checkout(){
  const { isAuthed } = useAuth();
  const nav = useNavigate();
  const [addresses, setAddresses] = useState([]);
  const [addrId, setAddrId] = useState(null);
  const [cart, setCart] = useState({ items:[], total:0 });
  const [msg, setMsg] = useState("");
  if (!isAuthed) return <Navigate to="/login" replace />;

  useEffect(()=>{ (async()=>{
    const a = await listAddresses(); if (a.ok){ setAddresses(a.data.items); const def=a.data.items.find(x=>x.is_default==1)||a.data.items[0]; setAddrId(def?.id||null); }
    const c = await getCart(); if (c.ok) setCart(c.data);
  })(); }, []);

  async function placeOrder(e){
    e.preventDefault();
    if (!addrId){ setMsg("Chọn địa chỉ trước"); setTimeout(()=>setMsg(""),1000); return; }
    const rs = await createOrder({ address_id: addrId });
    if (rs.ok){ nav("/orders"); }
    else { setMsg(rs.error || rs.detail || "Đặt hàng thất bại"); setTimeout(()=>setMsg(""),1400); }
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Checkout</h1>
      {msg && <div className={styles.toastFixed}>{msg}</div>}

      <section className={styles.card}>
        <h2 className={styles.h2}>Địa chỉ giao hàng</h2>
        {addresses.length===0 ? <p>Chưa có địa chỉ. Vào Account → Addresses để thêm.</p> : (
          <ul className={styles.addrList}>
            {addresses.map(a=>(
              <li key={a.id} className={styles.addrItem}>
                <label>
                  <input type="radio" name="addr" checked={addrId===a.id} onChange={()=>setAddrId(a.id)} />
                  <div>
                    <b>{a.full_name}</b> · {a.phone}
                    <div>{a.line1}{a.line2?`, ${a.line2}`:''}</div>
                    <div>{[a.ward,a.district,a.province].filter(Boolean).join(", ")}</div>
                  </div>
                </label>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className={styles.card}>
        <h2 className={styles.h2}>Tóm tắt đơn hàng</h2>
        {cart.items.length===0 ? <p>Cart rỗng.</p> : (
          <ul className={styles.cartList}>
            {cart.items.map(it=>(
              <li key={it.product_id} className={styles.cartRow}>
                <div className={styles.name}>{it.name}</div>
                <div>× {it.quantity}</div>
                <div>${(Number(it.price)*Number(it.quantity)).toFixed(2)}</div>
              </li>
            ))}
          </ul>
        )}
        <div className={styles.total}>Total: ${Number(cart.total||0).toFixed(2)}</div>
        <button className={styles.btnPrimary} onClick={placeOrder} disabled={cart.items.length===0 || !addrId}>Đặt hàng</button>
      </section>
    </main>
  );
}
