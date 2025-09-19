// src/pages/Account/Addresses.jsx
import { useEffect, useMemo, useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext.jsx";
import { listAddresses, createAddress, updateAddress, deleteAddress } from "../../api";
import styles from "./Addresses.module.css";

// Dùng file JSON full: src/data/vn-address.json
// Cấu trúc phổ biến: { data or level1s or cities or [ ... ] }
// Mỗi phần tử cấp 1 có tên tỉnh (name) và mảng cấp 2 (level2s/children) -> quận/huyện
// Cấp 2 có mảng cấp 3 (level3s/children) -> phường/xã
import VN_RAW from "../../data/vn-address.json";

// CHUẨN HOÁ dữ liệu để luôn có mảng cấp-1 (L1), cấp-2 là .level2s, cấp-3 là .level3s
function normalizeVN(raw){
  // Lấy mảng cấp-1
  const level1s = Array.isArray(raw) ? raw
                : Array.isArray(raw?.data) ? raw.data
                : Array.isArray(raw?.level1s) ? raw.level1s
                : Array.isArray(raw?.cities) ? raw.cities
                : [];

  // Map đảm bảo level2s/level3s
  return level1s.map(l1 => {
    const level2s = Array.isArray(l1.level2s) ? l1.level2s
                   : Array.isArray(l1.children) ? l1.children
                   : [];
    return {
      ...l1,
      level2s: level2s.map(l2 => {
        const level3s = Array.isArray(l2.level3s) ? l2.level3s
                       : Array.isArray(l2.children) ? l2.children
                       : [];
        return { ...l2, level3s };
      })
    };
  });
}

const empty = {
  full_name:"", phone:"",
  line1:"", line2:"",
  ward:"", district:"", province:"",
  postal_code:"", country:"Vietnam",
  is_default:false
};

export default function Addresses(){
  const { isAuthed } = useAuth();
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(empty);
  const [editingId, setEditingId] = useState(null);
  const [msg, setMsg] = useState("");

  if (!isAuthed) return <Navigate to="/login" replace />;

  async function load(){
    const rs = await listAddresses();
    if (rs.ok) setItems(rs.data.items || []);
  }
  useEffect(()=>{ load(); }, []);

  function setField(k, v){ setForm(f => ({...f, [k]: v})); }

  async function submit(e){
    e.preventDefault();
    const payload = { ...form, is_default: !!form.is_default };
    const rs = editingId ? await updateAddress({ id: editingId, ...payload }) : await createAddress(payload);
    if (rs.ok){
      setMsg(editingId ? "Đã cập nhật địa chỉ" : "Đã thêm địa chỉ");
      setForm(empty); setEditingId(null); await load();
    } else setMsg(rs.error || rs.detail || "Lỗi");
    setTimeout(()=>setMsg(""), 1400);
  }

  function startEdit(a){
    setEditingId(a.id);
    setForm({
      full_name:a.full_name, phone:a.phone, line1:a.line1, line2:a.line2||"",
      ward:a.ward||"", district:a.district||"", province:a.province||"",
      postal_code:a.postal_code||"", country:a.country||"Vietnam", is_default: !!a.is_default
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function makeDefault(id){
    const rs = await updateAddress({ id, is_default: true });
    if (rs.ok){ setMsg("Đã đặt mặc định"); setTimeout(()=>setMsg(""), 1000); await load(); }
  }
  async function remove(id){
    if (!confirm("Xoá địa chỉ này?")) return;
    const rs = await deleteAddress(id);
    if (rs.ok){ setMsg("Đã xoá"); setTimeout(()=>setMsg(""), 1000); await load(); }
  }

  // ===== Lọc theo cấp dựa trên JSON full đã chuẩn hoá =====
  const L1 = useMemo(() => normalizeVN(VN_RAW), []);
  const provinces = useMemo(() => L1.map(p => p.name), [L1]);
  const provinceObj = useMemo(() => L1.find(p => p.name === form.province) || null, [L1, form.province]);

  const districts = useMemo(
    () => (provinceObj ? (provinceObj.level2s || []).map(d => d.name) : []),
    [provinceObj]
  );
  const districtObj = useMemo(
    () => provinceObj?.level2s?.find(d => d.name === form.district) || null,
    [provinceObj, form.district]
  );

  const wards = useMemo(
    () => (districtObj ? (districtObj.level3s || []).map(w => w.name) : []),
    [districtObj]
  );

  function onChangeProvince(next){
    if (next === form.province) return;
    setForm(f => ({ ...f, province: next, district: "", ward: "" }));
  }
  function onChangeDistrict(next){
    if (next === form.district) return;
    setForm(f => ({ ...f, district: next, ward: "" }));
  }
  function onChangeWard(next){
    setForm(f => ({ ...f, ward: next }));
  }

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Địa chỉ giao hàng</h1>
      {msg && <div className={styles.toastFixed}>{msg}</div>}

      {/* Form add/edit */}
      <form className={styles.card} onSubmit={submit}>
        <div className={styles.grid2}>
          <label className={styles.label}>Họ tên
            <input
              className={styles.input}
              value={form.full_name}
              onChange={e=>setField("full_name", e.target.value)}
              required
            />
          </label>
          <label className={styles.label}>Số điện thoại
            <input
              className={styles.input}
              value={form.phone}
              onChange={e=>setField("phone", e.target.value.replace(/[^\d+]/g,""))}
              pattern="^(0|\+84)\d{9,10}$"
              title="SĐT VN: 10~11 số, bắt đầu 0 hoặc +84"
              required
            />
          </label>
        </div>

        <label className={styles.label}>Địa chỉ (line 1)
          <input className={styles.input} value={form.line1} onChange={e=>setField("line1", e.target.value)} required />
        </label>
        <label className={styles.label}>Địa chỉ (line 2) — tuỳ chọn
          <input className={styles.input} value={form.line2} onChange={e=>setField("line2", e.target.value)} />
        </label>

        {/* 3 SELECT: Tỉnh/Quận/Phường */}
        <div className={styles.grid3}>
          <label className={styles.label}>Tỉnh/Thành phố
            <select
              className={`${styles.input} ${styles.select}`}
              value={form.province || ""}
              onChange={e=>onChangeProvince(e.target.value)}
              required
            >
              <option value="">-- Chọn Tỉnh/Thành --</option>
              {provinces.map(name=> <option key={name} value={name}>{name}</option>)}
            </select>
          </label>

          <label className={styles.label}>Quận/Huyện
            <select
              className={`${styles.input} ${styles.select}`}
              value={form.district || ""}
              onChange={e=>onChangeDistrict(e.target.value)}
              required
              disabled={!form.province}
            >
              <option value="">-- Chọn Quận/Huyện --</option>
              {districts.map(name=> <option key={name} value={name}>{name}</option>)}
            </select>
          </label>

          <label className={styles.label}>Phường/Xã
            <select
              className={`${styles.input} ${styles.select}`}
              value={form.ward || ""}
              onChange={e=>onChangeWard(e.target.value)}
              disabled={!form.district}
            >
              <option value="">-- Chọn Phường/Xã --</option>
              {wards.map(name=> <option key={name} value={name}>{name}</option>)}
            </select>
          </label>
        </div>

        <div className={styles.grid3}>
          <label className={styles.label}>Mã bưu chính
            <input
              className={styles.input}
              value={form.postal_code}
              onChange={e=>setField("postal_code", e.target.value.replace(/\D/g,""))}
            />
          </label>
          <label className={styles.label}>Quốc gia
            <input className={styles.input} value={form.country} onChange={e=>setField("country", e.target.value)} />
          </label>
          <label className={styles.checkLabel}>
            <input type="checkbox" checked={form.is_default} onChange={e=>setField("is_default", e.target.checked)} />
            Đặt làm mặc định
          </label>
        </div>

        <div className={styles.row}>
          <button className={styles.btnPrimary} type="submit">{editingId ? "Cập nhật" : "Thêm địa chỉ"}</button>
          {editingId && <button type="button" className={styles.btnGhost} onClick={()=>{ setEditingId(null); setForm(empty); }}>Huỷ</button>}
        </div>
      </form>

      {/* List */}
      <section className={styles.listWrap}>
        {items.length===0 ? <p>Chưa có địa chỉ nào.</p> : (
          <ul className={styles.list}>
            {items.map(a=>(
              <li key={a.id} className={styles.addr}>
                <div className={styles.header}>
                  <div className={styles.name}>{a.full_name} {a.is_default ? <span className={styles.default}>Default</span> : null}</div>
                  <div className={styles.phone}>{a.phone}</div>
                </div>
                <div className={styles.lines}>
                  <div>{a.line1}</div>
                  {a.line2 && <div>{a.line2}</div>}
                  <div>{[a.ward, a.district, a.province].filter(Boolean).join(", ")}</div>
                  <div>{[a.postal_code, a.country].filter(Boolean).join(" · ")}</div>
                </div>
                <div className={styles.actions}>
                  {!a.is_default && <button onClick={()=>makeDefault(a.id)} className={styles.btnSmall}>Đặt mặc định</button>}
                  <button onClick={()=>startEdit(a)} className={styles.btnSmall}>Sửa</button>
                  <button onClick={()=>remove(a.id)} className={styles.btnDangerSmall}>Xoá</button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
