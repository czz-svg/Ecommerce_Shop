import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext.jsx";
import { fetchProfile, updateProfile, changePassword } from "../../api";
import styles from "./Account.module.css";
import { NavLink } from "react-router-dom";

export default function Account() {
  const { isAuthed, user, login, logout } = useAuth();

  // ----- Thông tin hồ sơ -----
  const [fullName, setFullName] = useState(user?.full_name || "");
  const [gender, setGender] = useState(user?.gender || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [birthdate, setBirthdate] = useState(user?.birthdate || "");
  const [msg, setMsg] = useState("");

  // ----- Đổi mật khẩu -----
  const [current, setCurrent] = useState("");
  const [nextPwd, setNextPwd] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pwdMsg, setPwdMsg] = useState("");

  useEffect(() => {
    if (!isAuthed) return;
    (async () => {
      const rs = await fetchProfile();
      if (rs.ok) {
        setFullName(rs.data.full_name || "");
        setGender(rs.data.gender || "");
        setPhone(rs.data.phone || "");
        setBirthdate(rs.data.birthdate || "");
        const token = localStorage.getItem("token");
        login(token, rs.data); // đồng bộ tên mới lên nav
      }
    })();
  }, [isAuthed]);

  if (!isAuthed) return <Navigate to="/login" replace />;

  async function saveProfile(e) {
    e.preventDefault();
    const rs = await updateProfile({
      full_name: fullName.trim(),
      gender: gender || "",
      phone: phone.trim(),
      birthdate: birthdate || "",
    });
    if (rs.ok) {
      const token = localStorage.getItem("token");
      login(token, rs.data);
      setMsg("Đã lưu thông tin");
    } else {
      setMsg(rs.error || rs.detail || "Lỗi");
    }
    setTimeout(() => setMsg(""), 1500);
  }

  async function handleChangePassword(e) {
    e.preventDefault();
    if (nextPwd.length < 6) {
      setPwdMsg("Mật khẩu mới ≥ 6 ký tự");
      setTimeout(() => setPwdMsg(""), 1500);
      return;
    }
    if (nextPwd !== confirm) {
      setPwdMsg("Xác nhận mật khẩu không khớp");
      setTimeout(() => setPwdMsg(""), 1500);
      return;
    }
    const rs = await changePassword({
      current_password: current,
      new_password: nextPwd,
    });
    if (rs.ok) {
      // server rotate token -> cập nhật token mới nhưng giữ user hiện tại
      login(rs.data.token, user);
      setCurrent("");
      setNextPwd("");
      setConfirm("");
      setPwdMsg("Đổi mật khẩu thành công");
    } else {
      setPwdMsg(rs.error || rs.detail || "Đổi mật khẩu thất bại");
    }
    setTimeout(() => setPwdMsg(""), 1800);
  }

  return (
    <main className={styles.page}>
      {isAuthed && (
        <div className={styles.links}>
          <NavLink to="/saved" className={styles.link}>Saved</NavLink>
          <NavLink to="/orders" className={styles.link}>
            Orders
          </NavLink>
        </div>
      )}

      {/* Hồ sơ người dùng */}
      <h1 className={styles.title}>Account Settings</h1>
      <form className={styles.card} onSubmit={saveProfile}>
        <h2 className={styles.h2}>Thông tin hồ sơ</h2>
        <label className={styles.label}>
          Họ tên
          <input
            className={styles.input}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
          />
        </label>

        <label className={styles.label}>
          Giới tính
          <select
            className={styles.input}
            value={gender}
            onChange={(e) => setGender(e.target.value)}
          >
            <option value="">-- Không chọn --</option>
            <option value="male">Nam</option>
            <option value="female">Nữ</option>
            <option value="other">Khác</option>
          </select>
        </label>

        <label className={styles.label}>
          Số điện thoại
          <input
            className={styles.input}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="vd: 0901234567"
          />
        </label>

        <label className={styles.label}>
          Ngày sinh
          <input
            className={styles.input}
            type="date"
            value={birthdate || ""}
            onChange={(e) => setBirthdate(e.target.value)}
          />
        </label>

        <button className={styles.btnPrimary} type="submit">
          Lưu
        </button>
        {msg && <div className={styles.toast}>{msg}</div>}
      </form>

      {/* Đổi mật khẩu */}
      <section className={styles.card}>
        <h2 className={styles.h2}>Đổi mật khẩu</h2>
        <form className={styles.form} onSubmit={handleChangePassword}>
          <label className={styles.label}>
            Mật khẩu hiện tại
            <input
              className={styles.input}
              type="password"
              value={current}
              onChange={(e) => setCurrent(e.target.value)}
              required
            />
          </label>
          <label className={styles.label}>
            Mật khẩu mới (≥ 6)
            <input
              className={styles.input}
              type="password"
              value={nextPwd}
              onChange={(e) => setNextPwd(e.target.value)}
              required
            />
          </label>
          <label className={styles.label}>
            Xác nhận mật khẩu mới
            <input
              className={styles.input}
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
          </label>
          <div className={styles.row}>
            <button className={styles.btnPrimary} type="submit">
              Đổi mật khẩu
            </button>
            <button
              className={styles.btnGhost}
              type="button"
              onClick={() => {
                setCurrent("");
                setNextPwd("");
                setConfirm("");
              }}
            >
              Reset
            </button>
          </div>
          {pwdMsg && <div className={styles.toast}>{pwdMsg}</div>}
        </form>
      </section>

      <section className={styles.cardMuted}>
        <div>
          Email: <b>{user?.email}</b>
        </div>
        <button className={styles.btnDanger} onClick={logout}>
          Đăng xuất
        </button>
      </section>
    </main>
  );
}
