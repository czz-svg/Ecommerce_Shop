import { useEffect, useState } from "react";
import { useAuth } from "../../auth/AuthContext.jsx";
import { adminListProducts, adminDeleteProduct } from "../../api";
import { NavLink, Navigate, useNavigate } from "react-router-dom";
import styles from "./AdminTable.module.css";

export default function AdminProductList(){
  const { isAuthed, user } = useAuth();
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [msg, setMsg] = useState("");
  const nav = useNavigate();

  async function load(){
    const rs = await adminListProducts({ page, limit:20, q, category_slug:cat });
    if (rs.ok){ setRows(rs.data.items); setPages(rs.data.pagination.pages); }
    else { setMsg(rs.error || rs.detail || "Lỗi"); setTimeout(()=>setMsg(""),1500); }
  }
  useEffect(()=>{ load(); }, [page, cat]);
  async function search(e){ e.preventDefault(); setPage(1); await load(); }

  async function del(id){
    if (!confirm("Xoá sản phẩm này?")) return;
    const rs = await adminDeleteProduct(id);
    if (rs.ok){ setMsg("Đã xoá"); setTimeout(()=>setMsg(""),1000); await load(); }
    else { setMsg(rs.error || rs.detail || "Lỗi"); setTimeout(()=>setMsg(""),1500); }
  }

  if (!isAuthed) return <Navigate to="/login" replace />;
  if (user?.role !== 'admin') return <main className={styles.page}><p>403 - Admin only</p></main>;

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Admin — Products</h1>
      {msg && <div className={styles.toastFixed}>{msg}</div>}

      <form className={styles.toolbar} onSubmit={search}>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder="Search name/description..." />
        <select value={cat} onChange={e=>setCat(e.target.value)}>
          <option value="">All</option>
          <option value="laptop">Laptop</option>
          <option value="keyboard">Keyboard</option>
          <option value="mouse">Mouse</option>
        </select>
        <button>Search</button>
        <NavLink to="/admin/products/new" className={styles.btnPrimary}>+ New</NavLink>
      </form>

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead><tr><th>ID</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr></thead>
          <tbody>
            {rows.map(r=>(
              <tr key={r.id}>
                <td>{r.id}</td>
                <td className={styles.nameCell}>
                  <img src={r.image_url} alt="" />
                  <div>
                    <div className={styles.name}>{r.name}</div>
                    <div className={styles.sub}>{(r.description || "").slice(0,60)}</div>
                  </div>
                </td>
                <td>{r.category_name || r.category_slug}</td>
                <td>${Number(r.price).toFixed(2)}</td>
                <td>{r.stock}</td>
                <td className={styles.actions}>
                  <button onClick={()=>nav(`/admin/products/${r.id}/edit`)}>Edit</button>
                  <button className={styles.danger} onClick={()=>del(r.id)}>Delete</button>
                </td>
              </tr>
            ))}
            {rows.length===0 && <tr><td colSpan={6} className={styles.empty}>No results</td></tr>}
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
