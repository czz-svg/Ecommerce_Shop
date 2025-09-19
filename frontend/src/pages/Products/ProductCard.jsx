import { NavLink } from "react-router-dom";
import styles from "./Products.module.css";

export default function ProductCard({ p, onAdd, saved, onToggleSave }){
  return (
    <div className={styles.card}>
      <button
        className={saved ? styles.heartSaved : styles.heart}
        onClick={onToggleSave}
        aria-label={saved ? "Unsave" : "Save"}
        title={saved ? "Bỏ lưu" : "Lưu sản phẩm"}
      >♥</button>

      <NavLink to={`/products/${p.id}`} className={styles.thumb}>
        <img src={p.image_url} alt={p.name} loading="lazy" />
      </NavLink>

      <NavLink to={`/products/${p.id}`} className={styles.name}>
        {p.name}
      </NavLink>

      <div className={styles.price}>${Number(p.price).toFixed(2)}</div>
      <button className={styles.add} onClick={onAdd}>Add to Cart</button>
    </div>
  );
}
