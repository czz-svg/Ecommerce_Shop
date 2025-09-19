import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { loginUser } from "../../api";
import { useAuth } from "../../auth/AuthContext.jsx";
import styles from "./Login.module.css";

export default function Login(){
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const nav = useNavigate();
  const { login } = useAuth();

  async function handleSubmit(e){
    e.preventDefault();
    const rs = await loginUser({ email, password });
    if (rs.ok) {
      login(rs.data.token, rs.data.user); // ⬅️ cập nhật context
      setMsg("Đăng nhập thành công!");
      nav("/products"); // điều hướng về trang sản phẩm
    } else {
      setMsg(rs.error || "Đăng nhập thất bại");
    }
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Login</h1>
      <form className={styles.form} onSubmit={handleSubmit}>
        <input className={styles.input} type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="Email" required />
        <input className={styles.input} type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Password" required />
        <button className={styles.button} type="submit">Login</button>
      </form>
      {msg && <p className={styles.message}>{msg}</p>}
    </main>
  );
}
