import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import { useAuth } from "./auth/AuthContext";
import styles from "./App.module.css";

import Register from "./pages/Register/Register";
import Login from "./pages/Login/Login";
import AllProducts from "./pages/Products/AllProducts";
import Laptops from "./pages/Products/Laptops";
import Keyboards from "./pages/Products/Keyboards";
import Mice from "./pages/Products/Mice";
import ProductDetail from "./pages/Products/ProductDetail";
import Cart from "./pages/Cart/Cart";
import Account from "./pages/Account/Account";
import Saved from "./pages/Saved/Saved";
import AdminProducts from "./pages/Admin/AdminProducts";
import AdminProductList from "./pages/Admin/AdminProductList";
import AdminProductEdit from "./pages/Admin/AdminProductEdit";
import Addresses from "./pages/Address/Addresses";
import Checkout from "./pages/Checkout/Checkout";
import Orders from "./pages/Orders/Orders";
import AdminOrders from "./pages/Admin/AdminOrders";
import OrderDetail from "./pages/Orders/OrderDetail";
import AdminOrderDetail from "./pages/Admin/AdminOrderDetail";
import AdminUsers from "./pages/Admin/AdminUsers";

export default function App() {
  const { isAuthed, user, logout } = useAuth();

  const linkClass = ({ isActive }) =>
    [styles.link, isActive && styles.active].filter(Boolean).join(" ");

  return (
    <BrowserRouter>
      <header className={styles.header}>
        <nav className={styles.nav}>
          <NavLink to="/products" className={linkClass}>Products</NavLink>
          <NavLink to="/products/laptops" className={linkClass}>Laptops</NavLink>
          <NavLink to="/products/keyboards" className={linkClass}>Keyboards</NavLink>
          <NavLink to="/products/mice" className={linkClass}>Mice</NavLink>

          {isAuthed && user?.role === "admin" && (
            <>
            <NavLink to="/admin/products" className={linkClass}>Admin</NavLink>
            <NavLink to="/admin/users" className={linkClass}>Users</NavLink>
            </>
          )}

          <div className={styles.spacer} />

          
          {isAuthed && (
            <>
            <NavLink to="/cart" className={linkClass}>Cart</NavLink>
              
              {user?.role === "admin" && (
                <NavLink to="/admin/orders" className={linkClass}>Admin Orders</NavLink>
              )}
            </>
          )}

          {!isAuthed ? (
            <>
              <NavLink to="/register" className={linkClass}>Register</NavLink>
              <NavLink to="/login" className={linkClass}>Login</NavLink>
            </>
          ) : (
            <>
            
              <NavLink to="/account/addresses" className={linkClass}>Addresses</NavLink>
              <span className={styles.user}>
                Hi,{" "}
                {(user && <NavLink to="/account" className={styles.link}>{user?.full_name}</NavLink>) || "User"}
              </span>
              <button className={styles.btn} onClick={logout}>Logout</button>
            </>
          )}
        </nav>
      </header>

      <main className={styles.page}>
        <Routes>
          <Route path="/products" element={<AllProducts />} />
          <Route path="/products/laptops" element={<Laptops />} />
          <Route path="/products/keyboards" element={<Keyboards />} />
          <Route path="/products/mice" element={<Mice />} />
          <Route path="/products/:id" element={<ProductDetail />} />

          <Route path="/cart" element={<Cart />} />
          <Route path="/account" element={<Account />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />

          <Route path="*" element={<AllProducts />} />
          <Route path="/saved" element={<Saved />} />

          <Route path="/admin/products" element={<AdminProductList />} />
          <Route path="/admin/products/new" element={<AdminProducts />} />
          <Route path="/admin/products/:id/edit" element={<AdminProductEdit />} />

          <Route path="/account/addresses" element={<Addresses />} />
          <Route path="/checkout" element={<Checkout />} />

          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:id" element={<OrderDetail />} />

          <Route path="/admin/orders" element={<AdminOrders />} />
          <Route path="/admin/orders/:id" element={<AdminOrderDetail />} />
          <Route path="/admin/users" element={<AdminUsers />} />
        </Routes>
      </main>
    </BrowserRouter>
  );
}
