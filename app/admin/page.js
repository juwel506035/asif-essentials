"use client";
import { useEffect, useState, useCallback } from "react";

const STATUSES = ["pending", "confirmed", "delivered", "cancelled"];

export default function Admin() {
  const [authed, setAuthed] = useState(null);
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const [pw, setPw] = useState("");
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/orders", { cache: "no-store" });
    if (res.status === 401) return setAuthed(false);
    setOrders(await res.json());
    setAuthed(true);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function login(e) {
    e.preventDefault();
    setErr("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password: pw }),
    });
    if (!res.ok) return setErr("Wrong password");
    load();
  }

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthed(false);
    setPw("");
  }

  async function setStatus(id, status) {
    await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    load();
  }

  async function remove(id) {
    if (!confirm("Delete this order?")) return;
    await fetch(`/api/orders/${id}`, { method: "DELETE" });
    load();
  }

  if (authed === null) {
    return (
      <main className="admin-screen">
        <div className="admin-loading"><span className="admin-spinner" /><p>Loading your dashboard…</p></div>
      </main>
    );
  }

  if (!authed) {
    return (
      <main className="admin-screen">
        <section className="admin-login-card">
          <img src="/brandin-logo.png" alt="ASIF Essentials" className="admin-login-logo" />
          <span className="pill">Order dashboard</span>
          <h1 className="serif">Welcome back</h1>
          <p className="muted">Sign in to manage customer orders.</p>
          <form className="admin-login-form" onSubmit={login}>
            <label htmlFor="admin-password">Admin password</label>
            <input id="admin-password" type="password" placeholder="Enter your password" value={pw} onChange={(e) => setPw(e.target.value)} autoFocus />
            {err && <p className="error" role="alert">{err}</p>}
            <button className="btn btn-primary full">Log in</button>
          </form>
        </section>
      </main>
    );
  }

  const active = orders.filter((o) => o.status !== "cancelled");
  const revenue = orders.filter((o) => o.status === "delivered").reduce((sum, o) => sum + o.total, 0);
  const shown = filter === "all" ? orders : orders.filter((o) => o.status === filter);
  const stats = [
    ["Total orders", orders.length, "▤"],
    ["Pending", orders.filter((o) => o.status === "pending").length, "◷"],
    ["Active order value", `৳ ${active.reduce((sum, o) => sum + o.total, 0)}`, "↗"],
    ["Delivered revenue", `৳ ${revenue}`, "✓"],
  ];

  return (
    <main className="admin-wrap">
      <header className="admin-head admin-head-modern">
        <div className="admin-heading">
          <span className="pill">ASIF Essentials · Admin</span>
          <h1>Order dashboard</h1>
          <p className="muted">Track new orders, update their status and review sales.</p>
        </div>
        <div className="row admin-actions">
          <button className="btn btn-outline btn-sm" onClick={load}>↻ &nbsp;Refresh orders</button>
          <button className="btn btn-light btn-sm" onClick={logout}>Log out</button>
        </div>
      </header>

      <div className="admin-dashboard-grid">
        <aside className="admin-sidebar">
          <section className="admin-side-section" aria-label="Order summary">
            <div className="admin-side-heading"><h2 className="serif">Overview</h2><span className="muted">Live order summary</span></div>
      <section className="stats" aria-label="Order summary">
        {stats.map(([label, value, icon], index) => (
          <article key={label} className={`stat stat-${index + 1}`}>
            <span className="stat-icon" aria-hidden="true">{icon}</span>
            <small>{label}</small>
            <b>{value}</b>
          </article>
        ))}
      </section>

          </section>
          <section className="admin-side-section admin-filter-section">
            <div className="admin-side-heading"><h2 className="serif">Filter orders</h2><span className="muted">Choose a status</span></div>
      <div className="admin-filters" aria-label="Filter orders">
        {["all", ...STATUSES].map((status) => (
          <button key={status} className={status === filter ? "chip on" : "chip"} onClick={() => setFilter(status)}><span>{status}</span><span className="filter-count">{status === "all" ? orders.length : orders.filter((order) => order.status === status).length}</span></button>
        ))}
      </div>

          </section>
        </aside>
        <section className="admin-orders-panel" aria-label="Orders">
      <div className="admin-table-heading">
        <div>
          <span className="pill">Order management</span>
          <h2 className="serif">Orders</h2>
          <p className="muted">Review customer details and update order progress.</p>
        </div>
        <span className="admin-order-count">{shown.length} {shown.length === 1 ? "order" : "orders"}</span>
      </div>

      <div className="table-wrap admin-table-wrap">
        <table className="admin-table">
          <thead>
            <tr><th>Order</th><th>Date</th><th>Customer</th><th>Phone</th><th>Address</th><th>Product</th><th>Qty</th><th>Total</th><th>Status</th><th>Action</th></tr>
          </thead>
          <tbody>
            {shown.length === 0 && <tr><td colSpan={10} className="empty">No orders here yet.</td></tr>}
            {shown.map((order) => (
              <tr key={order.id}>
                <td><b>{order.orderNo}</b></td>
                <td>{new Date(order.createdAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</td>
                <td>{order.name}</td>
                <td><a href={`tel:${order.phone}`}>{order.phone}</a></td>
                <td className="addr">{order.address}</td>
                <td>{order.productName}</td>
                <td>{order.quantity}</td>
                <td>৳ {order.total}</td>
                <td>
                  <select className={`st st-${order.status}`} value={order.status} onChange={(e) => setStatus(order.id, e.target.value)} aria-label={`Status for order ${order.orderNo}`}>
                    {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                  </select>
                </td>
                <td><button className="link-del" onClick={() => remove(order.id)}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        </div>
      </section>
      </div>
    </main>
  );
}
