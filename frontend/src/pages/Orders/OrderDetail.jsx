import { useEffect, useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext.jsx";
import { getOrder, userCancelOrder, userReceivedOrder } from "../../api";
import styles from "./OrderDetail.module.css";

const badge = s => s==='pending'?'#ffa726': s==='confirmed'?'#42a5f5': s==='completed'?'#66bb6a':'#ef5350';

export default function OrderDetail(){
  const { isAuthed } = useAuth();
  const { id } = useParams();
  const [ord, setOrd] = useState(null);
  const [items, setItems] = useState([]);
  const [hist, setHist] = useState([]);
  const [msg, setMsg] = useState("");

  if (!isAuthed) return <Navigate to="/login" replace />;

  async function load(){
    const rs = await getOrder(id);
    if (rs.ok){ setOrd(rs.data.order); setItems(rs.data.items); setHist(rs.data.history); }
    else setMsg(rs.error || rs.detail || "Không tải được đơn");
  }
  useEffect(()=>{ load(); }, [id]);

  async function cancel(){
    if (!confirm("Hủy đơn này?")) return;
    const rs = await userCancelOrder(Number(id));
    setMsg(rs.ok ? "Đã hủy đơn" : (rs.error || "Lỗi")); setTimeout(()=>setMsg(""), 1200);
    if (rs.ok) await load();
  }
  async function received(){
    const rs = await userReceivedOrder(Number(id));
    setMsg(rs.ok ? "Đã xác nhận nhận hàng" : (rs.error || "Lỗi")); setTimeout(()=>setMsg(""), 1200);
    if (rs.ok) await load();
  }

  if (!ord) return <main className={styles.page}><p>Loading… {msg}</p></main>;

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Đơn hàng #{id}</h1>
      {msg && <div className={styles.toastFixed}>{msg}</div>}

      <section className={styles.card}>
        <div className={styles.row}>
          <div><b>Trạng thái:</b> <span className={styles.badge} style={{background:badge(ord.status)}}>{ord.status}</span></div>
          <div><b>Tổng:</b> ${Number(ord.total).toFixed(2)}</div>
          <div><b>Ngày:</b> {new Date(ord.created_at).toLocaleString()}</div>
        </div>
      </section>

      <section className={styles.card}>
        <h2 className={styles.h2}>Địa chỉ giao</h2>
        <div className={styles.addr}>
          <div><b>{ord.ship_full_name}</b> · {ord.ship_phone}</div>
          <div>{ord.ship_line1}{ord.ship_line2 ? `, ${ord.ship_line2}` : ""}</div>
          <div>{[ord.ship_ward, ord.ship_district, ord.ship_province].filter(Boolean).join(", ")}</div>
          <div>{[ord.ship_postal_code, ord.ship_country].filter(Boolean).join(" · ")}</div>
        </div>
      </section>

      <section className={styles.card}>
        <h2 className={styles.h2}>Sản phẩm</h2>
        <ul className={styles.items}>
          {items.map(it=>(
            <li key={it.product_id} className={styles.item}>
              <div className={styles.name}>{it.name}</div>
              <div>× {it.quantity}</div>
              <div>${(Number(it.price)*Number(it.quantity)).toFixed(2)}</div>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.card}>
        <h2 className={styles.h2}>Hành động</h2>
        <div className={styles.actions}>
          {ord.status==='pending' && <button className={styles.btnDanger} onClick={cancel}>Hủy đơn</button>}
          {ord.status==='confirmed' && <>
            <button className={styles.btn} onClick={cancel}>Hủy</button>
            <button className={styles.btnPrimary} onClick={received}>Đã nhận</button>
          </>}
        </div>
      </section>

      <section className={styles.card}>
        <h2 className={styles.h2}>Lịch sử</h2>
        <ul className={styles.history}>
          {hist.map((h,i)=>(
            <li key={i}>
              <span className={styles.badge} style={{background:badge(h.status)}}>{h.status}</span>
              <span className={styles.note}>· {h.actor} · {new Date(h.created_at).toLocaleString()}</span>
              {h.note && <span className={styles.note}> · {h.note}</span>}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
