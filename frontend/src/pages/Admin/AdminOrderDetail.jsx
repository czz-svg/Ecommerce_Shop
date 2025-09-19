import { useEffect, useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext.jsx";
import { adminGetOrder, adminUpdateOrder } from "../../api";
import styles from "./AdminOrderDetail.module.css";

const badgeColor = s => s==='pending'?'#ffa726': s==='confirmed'?'#42a5f5': s==='completed'?'#66bb6a':'#ef5350';

export default function AdminOrderDetail(){
  const { isAuthed, user } = useAuth();
  const { id } = useParams();
  const [ord, setOrd] = useState(null);
  const [items, setItems] = useState([]);
  const [hist, setHist] = useState([]);
  const [msg, setMsg] = useState("");

  if (!isAuthed) return <Navigate to="/login" replace />;
  if (user?.role !== 'admin') return <main className={styles.page}><p>403 - Admin only</p></main>;

  async function load(){
    const rs = await adminGetOrder(id);
    if (rs.ok){ setOrd(rs.data.order); setItems(rs.data.items); setHist(rs.data.history); }
    else setMsg(rs.error || rs.detail || "Không tải được đơn");
  }
  useEffect(()=>{ load(); }, [id]);

  async function act(action){
    const rs = await adminUpdateOrder({ id: Number(id), action });
    setMsg(rs.ok ? `OK: ${action}` : (rs.error || rs.detail || "Lỗi"));
    setTimeout(()=>setMsg(""), 1200);
    if (rs.ok) await load();
  }

  if (!ord) return <main className={styles.page}><p>Loading… {msg}</p></main>;

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Order #{id}</h1>
      {msg && <div className={styles.toastFixed}>{msg}</div>}

      <section className={styles.card}>
        <div className={styles.row}>
          <div><b>User:</b> {ord.user_name || ord.user_id} · {ord.user_email}</div>
          <div><b>Status:</b> <span className={styles.badge} style={{background:badgeColor(ord.status)}}>{ord.status}</span></div>
          <div><b>Total:</b> ${Number(ord.total).toFixed(2)}</div>
          <div><b>Created:</b> {new Date(ord.created_at).toLocaleString()}</div>
        </div>
      </section>

      <section className={styles.card}>
        <h2 className={styles.h2}>Shipping Address</h2>
        <div className={styles.addr}>
          <div><b>{ord.ship_full_name}</b> · {ord.ship_phone}</div>
          <div>{ord.ship_line1}{ord.ship_line2 ? `, ${ord.ship_line2}` : ""}</div>
          <div>{[ord.ship_ward, ord.ship_district, ord.ship_province].filter(Boolean).join(", ")}</div>
          <div>{[ord.ship_postal_code, ord.ship_country].filter(Boolean).join(" · ")}</div>
        </div>
      </section>

      <section className={styles.card}>
        <h2 className={styles.h2}>Items</h2>
        <ul className={styles.items}>
          {items.map(it=>(
            <li key={it.product_id} className={styles.item}>
              <div className={styles.prod}>
                <img src={it.image_url} alt="" />
                <div>
                  <div className={styles.name}>{it.name}</div>
                  <div className={styles.sub}>ID {it.product_id} · Stock: {it.stock}</div>
                </div>
              </div>
              <div>× {it.quantity}</div>
              <div>${(Number(it.price)*Number(it.quantity)).toFixed(2)}</div>
            </li>
          ))}
        </ul>
        <div className={styles.totals}>
          <div>Subtotal: ${Number(ord.subtotal).toFixed(2)}</div>
          <div>Shipping: ${Number(ord.shipping).toFixed(2)}</div>
          <div className={styles.total}>Total: ${Number(ord.total).toFixed(2)}</div>
        </div>
      </section>

      <section className={styles.card}>
        <h2 className={styles.h2}>Actions</h2>
        <div className={styles.actions}>
          {ord.status==='pending'   && <button onClick={()=>act('confirm')} className={styles.btnPrimary}>Nhận đơn</button>}
          {ord.status!=='cancelled' && ord.status!=='completed' && <button onClick={()=>act('cancel')} className={styles.btnDanger}>Hủy</button>}
          {ord.status==='confirmed' && <button onClick={()=>act('complete')} className={styles.btn}>Hoàn thành</button>}
        </div>
      </section>

      <section className={styles.card}>
        <h2 className={styles.h2}>History</h2>
        <ul className={styles.history}>
          {hist.map((h,i)=>(
            <li key={i}>
              <span className={styles.badge} style={{background:badgeColor(h.status)}}>{h.status}</span>
              <span className={styles.note}> · {h.actor} · {new Date(h.created_at).toLocaleString()}</span>
              {h.note && <span className={styles.note}> · {h.note}</span>}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
