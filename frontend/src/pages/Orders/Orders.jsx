import { useEffect, useState } from "react";
import { Navigate, NavLink } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext.jsx";
import { listMyOrders, userCancelOrder, userReceivedOrder } from "../../api";
import styles from "./Orders.module.css";

const badge = s => s==='pending'?'#ffa726': s==='confirmed'?'#42a5f5': s==='completed'?'#66bb6a':'#ef5350';

export default function Orders(){
  const { isAuthed } = useAuth();
  const [rows,setRows]=useState([]); const [page,setPage]=useState(1); const [pages,setPages]=useState(1);
  const [msg,setMsg]=useState("");
  if (!isAuthed) return <Navigate to="/login" replace />;

  async function load(){
    const rs = await listMyOrders({ page, limit:10 });
    if (rs.ok){ setRows(rs.data.items); setPages(rs.data.pagination.pages); }
  }
  useEffect(()=>{ load(); },[page]);

  async function cancel(id){
    if (!confirm("Hủy đơn này?")) return;
    const rs = await userCancelOrder(id);
    setMsg(rs.ok?"Đã hủy đơn":(rs.error||"Lỗi")); setTimeout(()=>setMsg(""),1200); await load();
  }
  async function received(id){
    const rs = await userReceivedOrder(id);
    setMsg(rs.ok?"Đã xác nhận nhận hàng":(rs.error||"Lỗi")); setTimeout(()=>setMsg(""),1200); await load();
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Đơn hàng của tôi</h1>
      {msg && <div className={styles.toastFixed}>{msg}</div>}

      <ul className={styles.list}>
        {rows.map(o=>(
          <li key={o.id} className={styles.card}>
            <div className={styles.head}>
              <div># {o.id}</div>
              <span className={styles.badge} style={{background:badge(o.status)}}>{o.status}</span>
              <div className={styles.right}>${Number(o.total).toFixed(2)}</div>
            </div>
            <div className={styles.items}>
              {o.items.map(i=><span key={i.product_id}>{i.name} × {i.quantity}</span>)}
              {o.items.length===3 && <span>…</span>}
            </div>
            <div className={styles.actions}>
              <NavLink to={`/orders/${o.id}`} className={styles.btn}>Chi tiết</NavLink>
              {o.status==='pending' && <button className={styles.btnDanger} onClick={()=>cancel(o.id)}>Hủy</button>}
              {o.status==='confirmed' && <>
                <button className={styles.btn} onClick={()=>cancel(o.id)}>Hủy</button>
                <button className={styles.btnPrimary} onClick={()=>received(o.id)}>Đã nhận</button>
              </>}
            </div>
          </li>
        ))}
        {rows.length===0 && <li>Chưa có đơn nào.</li>}
      </ul>

      <div className={styles.pagination}>
        <button disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Prev</button>
        <span>{page} / {pages}</span>
        <button disabled={page>=pages} onClick={()=>setPage(p=>p+1)}>Next</button>
      </div>
    </main>
  );
}
