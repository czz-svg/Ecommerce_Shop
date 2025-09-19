import { useEffect, useState } from "react";
import { useParams, Navigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext.jsx";
import { fetchProduct, adminUpdateProduct } from "../../api";
import styles from "./AdminProducts.module.css";

export default function AdminProductEdit(){
  const { isAuthed, user } = useAuth();
  const { id } = useParams();
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState(null);

  useEffect(()=>{ (async()=>{
    const rs = await fetchProduct(id);
    if (rs.ok){
      setForm({
        name: rs.data.name||"",
        price: String(rs.data.price??""),
        stock: String(rs.data.stock??"0"),
        image_url: rs.data.image_url||"",
        description: rs.data.description||"",
        category_slug: rs.data.category_slug||""
      });
    } else setMsg(rs.error || rs.detail || "Không tải được sản phẩm");
  })(); }, [id]);

  if (!isAuthed) return <Navigate to="/login" replace />;
  if (user?.role!=='admin') return <main className={styles.page}><p>403 - Admin only</p></main>;
  if (!form) return <main className={styles.page}><p>Loading… {msg}</p></main>;

  function set(k,v){ setForm(f=>({...f,[k]:v})); }

  async function submit(e){
    e.preventDefault();
    const payload = {
      id: Number(id),
      name: form.name.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      image_url: form.image_url.trim(),
      description: form.description.trim(),
      category_slug: form.category_slug
    };
    const rs = await adminUpdateProduct(payload);
    if (rs.ok){
      setMsg("Đã lưu thay đổi");
      setTimeout(()=>setMsg(""), 1500);
    } else {
      setMsg(rs.error || rs.detail || "Lỗi"); setTimeout(()=>setMsg(""), 1800);
    }
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Edit Product #{id}</h1>
      {msg && <div className={styles.toastFixed}>{msg}</div>}

      <form className={styles.card} onSubmit={submit}>
        <label className={styles.label}>Tên sản phẩm
          <input className={styles.input} value={form.name} onChange={e=>set("name", e.target.value)} required/>
        </label>

        <div className={styles.row2}>
          <label className={styles.label}>Giá ($)
            <input className={styles.input} type="number" step="0.01" min="0" value={form.price} onChange={e=>set("price", e.target.value)} required/>
          </label>
          <label className={styles.label}>Tồn kho
            <input className={styles.input} type="number" min="0" value={form.stock} onChange={e=>set("stock", e.target.value)} required/>
          </label>
        </div>

        <label className={styles.label}>Ảnh (URL)
          <input className={styles.input} value={form.image_url} onChange={e=>set("image_url", e.target.value)} placeholder="https://..."/>
        </label>

        <label className={styles.label}>Category
          <select className={styles.input} value={form.category_slug} onChange={e=>set("category_slug", e.target.value)}>
            <option value="laptop">Laptop</option>
            <option value="keyboard">Keyboard</option>
            <option value="mouse">Mouse</option>
          </select>
        </label>

        <label className={styles.label}>Mô tả
          <textarea className={styles.textarea} rows={4} value={form.description} onChange={e=>set("description", e.target.value)} />
        </label>

        <button className={styles.btnPrimary} type="submit">Lưu</button>
      </form>
    </main>
  );
}
