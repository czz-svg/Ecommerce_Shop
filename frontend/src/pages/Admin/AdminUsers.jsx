import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext.jsx";
import { adminListUsers, adminDeleteUser } from "../../api";
import styles from "./AdminTable.module.css";

export default function AdminUsers() {
  const { user, isAuthed } = useAuth();
  if (!isAuthed) return <Navigate to="/login" replace />;
  if (user?.role !== "admin") return <main className={styles.page}><p>403 - Admin only</p></main>;

  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const limit = 20;
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [qInput, setQInput] = useState("");
  const [q, setQ] = useState("");
  const [msg, setMsg] = useState("");

  async function load() {
    const rs = await adminListUsers({ page, limit, q });
    if (rs?.ok) {
      const { items = [], pagination = {} } = rs.data || {};
      setItems(items);
      setPages(pagination.pages || 1);
      setTotal(pagination.total || 0);
      setMsg("");
    } else {
      setItems([]); setPages(1); setTotal(0);
      setMsg(rs?.error || "Lỗi tải danh sách");
    }
  }
  useEffect(() => { load(); }, [page, q]);

  function onSearch(e) {
    e.preventDefault();
    setPage(1);
    setQ(qInput.trim());
  }

  async function handleDelete(id) {
    if (id === user?.id) { setMsg("Không thể xoá chính bạn"); return; }
    if (!confirm("Xoá user này?")) return;
    const rs = await adminDeleteUser(id);
    if (rs?.ok) {
      setItems(prev => prev.filter(u => u.id !== id));
      setTotal(t => Math.max(0, t - 1));
      if (items.length === 1 && page > 1) setPage(p => p - 1);
    } else {
      setMsg(rs?.error || "Xoá thất bại");
    }
  }

  return (
    <main className={styles.page}>
      <h2 className={styles.title}>Users</h2>

      <form onSubmit={onSearch} className={styles.toolbar}>
        <input
          value={qInput}
          onChange={(e) => setQInput(e.target.value)}
          placeholder="Tìm theo tên hoặc SĐT"
        />
        <button type="submit" className={styles.btnPrimary}>Tìm</button>
      </form>

      {msg && <div className={styles.toastFixed}>{msg}</div>}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>ID</th>
              <th>Họ tên</th>
              <th>Giới tính</th>
              <th>SĐT</th>
              <th>Ngày sinh</th>
              <th>Email</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td colSpan={7} className={styles.empty}>Không có dữ liệu</td>
              </tr>
            ) : items.map(u => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>
                  <div className={styles.nameCell}>
                    {/* Nếu có avatar: <img src={u.avatar_url} alt="" /> */}
                    <div>
                      <div className={styles.name}>{u.full_name}</div>
                      <div className={styles.sub}>{u.email}</div>
                    </div>
                  </div>
                </td>
                <td>{u.gender || ""}</td>
                <td>{u.phone || ""}</td>
                <td>{u.birthdate || ""}</td>
                <td>{u.email}</td>
                <td>
                  <div className={styles.actions}>
                    <button
                      onClick={() => handleDelete(u.id)}
                      disabled={u.id === user?.id}
                      className={styles.danger}
                      title={u.id === user?.id ? "Không thể xoá chính bạn" : "Xoá"}
                    >
                      Xoá
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className={styles.pagination}>
        <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}>← Trước</button>
        <span>Trang {page}/{pages} — Tổng {total}</span>
        <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page >= pages}>Sau →</button>
      </div>
    </main>
  );
}
