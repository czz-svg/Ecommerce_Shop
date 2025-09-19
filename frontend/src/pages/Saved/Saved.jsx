// frontend/src/pages/Saved/Saved.jsx
import { useEffect, useState } from "react";
import { listSaved, unsaveProduct, addToCart } from "../../api";
import styles from "./Saved.module.css";
import { NavLink } from "react-router-dom";

export default function Saved(){
  const [items, setItems] = useState([]);
  const [msg, setMsg] = useState("");
  const [adding, setAdding] = useState(new Set()); // để disable nút theo id

  async function load(){
    const rs = await listSaved({ with_products:true });
    if (rs.ok) setItems(rs.data.items || []);
  }
  useEffect(()=>{ load(); }, []);

  async function handleAdd(id){
    if (adding.has(id)) return;
    const s = new Set(adding); s.add(id); setAdding(s);

    const rs = await addToCart({ product_id:id, quantity:1 }); 
    setMsg(rs.ok ? "Đã thêm vào giỏ" : (rs.error || "Lỗi"));
    setTimeout(()=>setMsg(""), 1200);

    s.delete(id); setAdding(new Set(s));
  }

  async function remove(id){
    const rs = await unsaveProduct(id);
    if (rs.ok) {
      setItems(items => items.filter(x => x.id !== id));
      setMsg("Đã bỏ lưu");
      setTimeout(()=>setMsg(""), 1000);
    }
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Đã lưu</h1>

      {/* Toast nổi, không làm nhảy bố cục */}
      {msg && <div className={styles.toastFixed} role="status" aria-live="polite">{msg}</div>}

      {items.length === 0 ? <p>Chưa có sản phẩm nào.</p> : (
        <ul className={styles.grid}>
          {items.map(p => (
            <li key={p.id} className={styles.card}>
              <NavLink to={`/products/${p.id}`} className={styles.thumb}>
                <img src={p.image_url} alt={p.name} />
              </NavLink>
              <NavLink to={`/products/${p.id}`} className={styles.name}>{p.name}</NavLink>
              <div className={styles.price}>${Number(p.price).toFixed(2)}</div>
              <div className={styles.row}>
                <button
                  className={styles.btn}
                  onClick={() => handleAdd(p.id)}
                  disabled={adding.has(p.id)}
                >
                  {adding.has(p.id) ? "Adding..." : "Add to Cart"}
                </button>
                <button className={styles.btnDanger} onClick={() => remove(p.id)}>Bỏ lưu</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
