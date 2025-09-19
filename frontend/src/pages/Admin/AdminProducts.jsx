import { useState } from "react";
import { useAuth } from "../../auth/AuthContext.jsx";
import { createProduct } from "../../api";
import styles from "./AdminProducts.module.css";
import { Navigate } from "react-router-dom";

export default function AdminProducts(){
  const { isAuthed, user } = useAuth();
  if (!isAuthed) return <Navigate to="/login" replace />;
  if (user?.role !== "admin") return <main className={styles.page}><p>403 - Admin only</p></main>;

  const [form, setForm] = useState({
    name:"", price:"", stock:"0", image_url:"", category_slug:"laptop", description:""
  });
  const [msg, setMsg] = useState("");

  function set(k,v){ setForm(f => ({...f, [k]: v})); }

  async function submit(e){
    e.preventDefault();
    const payload = {
      name: form.name.trim(),
      price: Number(form.price),
      stock: Number(form.stock),
      image_url: form.image_url.trim(),
      category_slug: form.category_slug,
      description: form.description.trim()
    };
    const rs = await createProduct(payload);
    if (rs.ok){
      setMsg("Tạo sản phẩm thành công (ID " + rs.data.id + ")");
      setForm({ name:"", price:"", stock:"0", image_url:"", category_slug:"laptop", description:"" });
    } else {
      setMsg(rs.error || rs.detail || "Lỗi");
    }
    setTimeout(()=>setMsg(""), 1800);
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Admin — Add Product</h1>
      {msg && <div className={styles.toastFixed}>{msg}</div>}

      <form className={styles.card} onSubmit={submit}>
        <label className={styles.label}>
          Tên sản phẩm
          <input className={styles.input} value={form.name} onChange={e=>set("name", e.target.value)} required />
        </label>

        <div className={styles.row2}>
          <label className={styles.label}>
            Giá ($)
            <input className={styles.input} type="number" step="0.01" min="0" value={form.price} onChange={e=>set("price", e.target.value)} required />
          </label>
          <label className={styles.label}>
            Tồn kho
            <input className={styles.input} type="number" min="0" value={form.stock} onChange={e=>set("stock", e.target.value)} required />
          </label>
        </div>

        <label className={styles.label}>
          Ảnh (URL)
          <input className={styles.input} value={form.image_url} onChange={e=>set("image_url", e.target.value)} placeholder="https://..." />
        </label>

        <label className={styles.label}>
          Category
          <select className={styles.input} value={form.category_slug} onChange={e=>set("category_slug", e.target.value)}>
            <option value="laptop">Laptop</option>
            <option value="keyboard">Keyboard</option>
            <option value="mouse">Mouse</option>
          </select>
        </label>

        <label className={styles.label}>
          Mô tả
          <textarea className={styles.textarea} value={form.description} onChange={e=>set("description", e.target.value)} rows={4} />
        </label>

        <button className={styles.btnPrimary} type="submit">Tạo sản phẩm</button>
      </form>
    </main>
  );
}
