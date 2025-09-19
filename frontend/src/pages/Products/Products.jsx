import { useEffect, useState } from "react";
import { fetchProducts, addToCart } from "../../api";
import { listSaved, saveProduct, unsaveProduct } from "../../api";
import Card from "./ProductCard";
import styles from "./Products.module.css";

const TITLE_MAP = { laptop:"Laptops", keyboard:"Keyboards", mouse:"Mice" };

export default function Products({ categorySlug }) {
  const [list, setList] = useState([]);
  const [savedIds, setSavedIds] = useState(new Set());
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [msg, setMsg] = useState("");

  async function load(){
    const rs = await fetchProducts({ page, q, limit: 12, category_slug: categorySlug });
    if (rs.ok) {
      setList(rs.data.items);
      setPages(rs.data.pagination.pages);
    }
    const sv = await listSaved(); // chỉ IDs
    if (sv.ok) setSavedIds(new Set(sv.data.ids || []));
  }
  useEffect(()=>{ setPage(1); }, [categorySlug]);
  useEffect(()=>{ load(); }, [page, categorySlug]);

  async function handleSearch(e){ e.preventDefault(); setPage(1); await load(); setQ("") }
  async function handleAdd(id){
    const rs = await addToCart({ product_id:id, quantity:1 });
    setMsg(rs.ok ? "Đã thêm vào giỏ" : (rs.error || "Lỗi"));
    setTimeout(()=>setMsg(""), 1200);
  }
  async function toggleSave(id){
    if (savedIds.has(id)){
      const rs = await unsaveProduct(id);
      if (rs.ok) { const s = new Set(savedIds); s.delete(id); setSavedIds(s);}
    } else {
      const rs = await saveProduct(id);
      if (rs.ok) { const s = new Set(savedIds); s.add(id); setSavedIds(s); }
    }
  }

  const title = TITLE_MAP[categorySlug] || "Products";

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>{title}</h1>
      <form className={styles.toolbar} onSubmit={handleSearch}>
        <input value={q} onChange={e=>setQ(e.target.value)} placeholder={`Search ${title.toLowerCase()}...`} />
        <button>Search</button>
      </form>

      {msg && (
  <div className={styles.toastFixed} role="status" aria-live="polite">
    {msg}
  </div>
)}
      {list.length===0&&<div><p>không tìm thầy sản phẩm </p> <button onClick={()=>load()}>back</button></div>}
      <div className={styles.grid}>
        {list.map(p => (
          <Card
            key={p.id}
            p={p}
            saved={savedIds.has(p.id)}
            onToggleSave={() => toggleSave(p.id)}
            onAdd={() => handleAdd(p.id)}
          />
        ))}
      </div>

      <div className={styles.pagination}>
        <button disabled={page<=1} onClick={()=>setPage(p=>p-1)}>Prev</button>
        <span>{page} / {pages}</span>
        <button disabled={page>=pages} onClick={()=>setPage(p=>p+1)}>Next</button>
      </div>
    </main>
  );
}
