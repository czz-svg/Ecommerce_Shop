import { useEffect, useState } from "react";
import { useAuth } from "../../auth/AuthContext.jsx";
import { adminListOrders, adminUpdateOrder } from "../../api";
import styles from "./AdminTable.module.css";
import { Navigate } from "react-router-dom";

const badge = s => s==='pending'?'#ffa726': s==='confirmed'?'#42a5f5': s==='completed'?'#66bb6a':'#ef5350';

export default function AdminOrders(){
  const { isAuthed, user } = useAuth();
  const [rows,setRows]=useState([]); const [status,setStatus]=useState(""); const [page,setPage]=useState(1); const [pages,setPages]=useState(1);
  const [msg,setMsg]=useState("");
  if(!isAuthed) return <Navigate to="/login" replace />;
  if(user?.role!=='admin') return <main className={styles.page}><p>403 - Admin only</p></main>;

  async function load(){
    const rs = await adminListOrders({ page, limit:20, status });
    if (rs.ok){ setRows(rs.data.items); setPages(rs.data.pagination.pages); }
  }
  useEffect(()=>{ load(); },[page,status]);

  async function act(id, action){
    const rs = await adminUpdateOrder({ id, action });
    setMsg(rs.ok ? `OK: ${action}` : (rs.error||"Lỗi")); setTimeout(()=>setMsg(""),1200); await load();
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Admin — Orders</h1>
      {msg && <div className={styles.toastFixed}>{msg}</div>}

      <div className={styles.toolbar}>
        <select value={status} onChange={e=>{ setPage(1); setStatus(e.target.value); }}>
          <option value="">All</option>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
          <option value="cancelled">Cancelled</option>
          <option value="completed">Completed</option>
        </select>
      </div>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead><tr><th>#</th><th>User</th><th>Status</th><th>Total</th><th>Created</th><th></th></tr></thead>
          <tbody>
            {rows.map(o=>(
              <tr key={o.id}>
                <td>{o.id}</td>
                <td>
                  <div className={styles.name}>{o.user_name||o.user_id}</div>
                  <div className={styles.sub}>{o.email}</div>
                </td>
                <td><span className={styles.badge} style={{background:badge(o.status)}}>{o.status}</span></td>
                <td>${Number(o.total).toFixed(2)}</td>
                <td>{new Date(o.created_at).toLocaleString()}</td>
                <td className={styles.actions}>
                  {o.status==='pending' && <button onClick={()=>act(o.id,'confirm')}>Nhận đơn</button>}
                  {o.status!=='cancelled' && o.status!=='completed' && <button className={styles.danger} onClick={()=>act(o.id,'cancel')}>Hủy</button>}
                  {o.status==='confirmed' && <button className={styles.primary} onClick={()=>act(o.id,'complete')}>Hoàn thành</button>}
                  <a href={`/admin/orders/${o.id}`} className={styles.linkBtn}>View</a>
                </td>
              </tr>
            ))}
            {rows.length===0 && <tr><td colSpan="6" className={styles.empty}>No orders</td></tr>}
          </tbody>
        </table>
      </div>

      <div className={styles.pagination}>
        <button disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Prev</button>
        <span>{page} / {pages}</span>
        <button disabled={page>=pages} onClick={()=>setPage(p=>p+1)}>Next</button>
      </div>
    </main>
  );
}
