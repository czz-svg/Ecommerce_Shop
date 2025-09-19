import { useEffect, useState } from "react";
import { useParams, NavLink } from "react-router-dom";
import { fetchProduct, addToCart } from "../../api";
import styles from "./ProductDetail.module.css";

export default function ProductDetail(){
  const { id } = useParams();
  const [p, setP] = useState(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    (async () => {
      const rs = await fetchProduct(id);
      if (rs.ok) setP(rs.data);
      else setMsg(rs.error || "Product not found");
    })();
  }, [id]);

  async function handleAdd(){
    const rs = await addToCart({ product_id: Number(id), quantity: 1 });
    setMsg(rs.ok ? "Added to cart" : (rs.error || "error"));
    setTimeout(()=>setMsg(""), 1200);
  }

  if (!p) return <main className={styles.page}><p>Loading… {msg && <span>({msg})</span>}</p></main>;

  return (
    <main className={styles.page}>
      <div className={styles.topbar}>
        <NavLink to="/products" className={styles.back}>← Back to Products</NavLink>
        {p.category_slug && (
          <NavLink to={`/products/${p.category_slug}s`} className={styles.cat}>
            {p.category_name}
          </NavLink>
        )}
      </div>

      <section className={styles.content}>
        <div className={styles.left}>
          <div className={styles.thumb}>
            <img src={p.image_url} alt={p.name} loading="lazy" />
          </div>
        </div>
        <div className={styles.right}>
          <h1 className={styles.title}>{p.name}</h1>
          <div className={styles.price}>${Number(p.price).toFixed(2)}</div>
          <div className={styles.stock}>{p.stock > 0 ? `In stock: ${p.stock}` : "Out of stock"}</div>
          <p className={styles.desc}>{p.description || "No description."}</p>

          <div className={styles.actions}>
            <button 
              className={styles.add}
              onClick={handleAdd}
              disabled={p.stock <= 0}
            >
              Add to Cart
            </button>
          </div>

          {msg && <div className={styles.toast}>{msg}</div>}
        </div>
      </section>
    </main>
  );
}
