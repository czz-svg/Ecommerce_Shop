import { useState } from "react";
import { registerUser } from "../../api";
import styles from "./Register.module.css"; 

export default function Register() {
  const [full_name, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    const rs = await registerUser({ full_name, email, password });
    setMsg(rs.ok ? "Đăng ký thành công!" : rs.error || "Lỗi");
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Register</h1>
      <form className={styles.form} onSubmit={handleSubmit}>
        <input
          className={styles.input}
          value={full_name}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="Full name"
          required
        />
        <input
          className={styles.input}
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          required
        />
        <input
          className={styles.input}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          required
        />
        <button className={styles.button} type="submit">Register</button>
      </form>
      {msg && <p className={styles.message}>{msg}</p>}
    </main>
  );
}
