"use client";
import { useEffect, useState, useCallback } from "react";
import { PRODUCTS } from "@/data/products";

const STATUSES = ["pending", "confirmed", "delivered", "cancelled"];
const STATUS_COLORS = {
  delivered: "#16a765",
  confirmed: "#21c4d5",
  pending: "#f5c400",
  cancelled: "#e53835",
};
const formatMoney = (value) => `৳${Number(value || 0).toLocaleString("en-BD")}`;
const localDate = () => { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`; };

export default function Admin() {
  const [authed, setAuthed] = useState(null);
  const [orders, setOrders] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [stock, setStock] = useState([]);
  const [stockDrafts, setStockDrafts] = useState({});
  const [stockThresholds, setStockThresholds] = useState({});
  const [expenseForm, setExpenseForm] = useState({ title: "", category: "other", amount: "", date: localDate() });
  const [financeMessage, setFinanceMessage] = useState("");
  const [financeError, setFinanceError] = useState("");
  const [savingStock, setSavingStock] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [email, setEmail] = useState("");
  const [pw, setPw] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [showForgotHelp, setShowForgotHelp] = useState(false);
  const [err, setErr] = useState("");

  const load = useCallback(async () => {
    const res = await fetch("/api/orders", { cache: "no-store" });
    if (res.status === 401) return setAuthed(false);
    setOrders(await res.json());
    const financeRes = await fetch("/api/admin/finance", { cache: "no-store" });
    if (financeRes.ok) {
      const finance = await financeRes.json();
      setExpenses(finance.expenses || []);
      setStock(finance.stock || []);
      setStockDrafts(Object.fromEntries((finance.stock || []).map((item) => [item.productId, String(item.quantity)])));
      setStockThresholds(Object.fromEntries((finance.stock || []).map((item) => [item.productId, String(item.lowStockAt ?? 5)])));
    } else setFinanceError("Expense and stock data could not be loaded.");
    setAuthed(true);
  }, []);

  useEffect(() => { load(); }, [load]);

  async function login(e) {
    e.preventDefault();
    setErr("");
    const res = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: pw }),
    });
    if (!res.ok) return setErr("Wrong email or password");
    load();
  }

  async function logout() {
    await fetch("/api/admin/login", { method: "DELETE" });
    setAuthed(false);
    setPw("");
  }

  async function setStatus(id, status) {
    const response = await fetch(`/api/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      setFinanceError(data.error || "Could not update order status.");
      return;
    }
    load();
  }

  async function remove(id) {
    if (!confirm("Delete this order?")) return;
    await fetch(`/api/orders/${id}`, { method: "DELETE" });
    load();
  }

  async function addExpense(event) {
    event.preventDefault();
    setFinanceError(""); setFinanceMessage("");
    const response = await fetch("/api/admin/finance", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(expenseForm) });
    const data = await response.json();
    if (!response.ok) return setFinanceError(data.error || "Could not save expense.");
    setExpenses((current) => [data.expense, ...current].sort((a, b) => b.date.localeCompare(a.date)));
    setExpenseForm({ title: "", category: "other", amount: "", date: localDate() });
    setFinanceMessage("Expense saved.");
  }

  async function removeExpense(id) {
    if (!confirm("Delete this expense?")) return;
    const response = await fetch(`/api/admin/finance?id=${encodeURIComponent(id)}`, { method: "DELETE" });
    if (!response.ok) return setFinanceError("Could not delete expense.");
    setExpenses((current) => current.filter((expense) => expense.id !== id));
  }

  async function saveStock(productId) {
    const quantity = Number(stockDrafts[productId] ?? 0);
    const lowStockAt = Number(stockThresholds[productId] ?? 5);
    setSavingStock(productId); setFinanceError(""); setFinanceMessage("");
    const response = await fetch("/api/admin/finance", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ productId, quantity, lowStockAt }) });
    const data = await response.json();
    if (!response.ok) setFinanceError(data.error || "Could not save stock.");
    else {
      setStock((current) => [...current.filter((item) => item.productId !== productId), { productId, quantity: data.quantity, lowStockAt: data.lowStockAt }]);
      setFinanceMessage("Stock updated.");
    }
    setSavingStock("");
  }

  if (authed === null) {
    return <main className="admin-screen"><div className="admin-loading"><span className="admin-spinner" /><p>Loading your dashboard…</p></div></main>;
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
            <label htmlFor="admin-email">Email address</label>
            <input id="admin-email" type="email" autoComplete="username" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoFocus required />
            <label htmlFor="admin-password">Admin password</label>
            <div className="admin-password-wrap">
              <input id="admin-password" type={showPw ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" value={pw} onChange={(e) => setPw(e.target.value)} required />
              <button className="password-visibility" type="button" onClick={() => setShowPw((visible) => !visible)} aria-label={showPw ? "Hide password" : "Show password"} aria-pressed={showPw}>
                {showPw ? (
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8" /><path d="M9.9 5.2A10.8 10.8 0 0112 5c5.5 0 9 7 9 7a16 16 0 01-3.1 3.8M6.2 6.2C3.9 7.8 3 12 3 12s3.5 7 9 7a10 10 0 003-.5" /></svg>
                ) : (
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12s3.5-7 9-7 9 7 9 7-3.5 7-9 7-9-7-9-7z" /><circle cx="12" cy="12" r="2.5" /></svg>
                )}
              </button>
            </div>
            {err && <p className="error" role="alert">{err}</p>}
            <button className="btn btn-primary full">Log in</button>
          </form>
          <div className="admin-forgot-password">
            <button type="button" onClick={() => setShowForgotHelp((visible) => !visible)} aria-expanded={showForgotHelp}>Forgot password?</button>
            {showForgotHelp && <p>To reset access, check <b>ADMIN_EMAIL</b> and update <b>ADMIN_PASSWORD</b> in Vercel under Settings → Environment Variables, then redeploy. There is no automatic email reset.</p>}
          </div>
        </section>
      </main>
    );
  }

  const activeOrders = orders.filter((order) => order.status !== "cancelled");
  const totalSales = activeOrders.reduce((sum, order) => sum + Number(order.total || 0), 0);
  const totalExpenses = expenses.reduce((sum, expense) => sum + Number(expense.amount || 0), 0);
  const stockByProduct = Object.fromEntries(stock.map((item) => [item.productId, item]));
  const stockRows = PRODUCTS.map((product) => ({
    ...product,
    quantity: Number(stockByProduct[product.id]?.quantity || 0),
    lowStockAt: Number(stockByProduct[product.id]?.lowStockAt ?? 5),
    value: product.price * Number(stockByProduct[product.id]?.quantity || 0),
  }));
  const lowStockProducts = stockRows.filter((product) => product.quantity <= product.lowStockAt);
  const stockValue = stockRows.reduce((sum, product) => sum + product.value, 0);
  const netProfit = totalSales - totalExpenses;
  const categoryStock = Object.values(stockRows.reduce((result, product) => {
    if (!result[product.category]) result[product.category] = { name: product.category, quantity: 0, value: 0 };
    result[product.category].quantity += product.quantity;
    result[product.category].value += product.value;
    return result;
  }, {}));
  const transactions = [
    ...activeOrders.map((order) => ({ id: `order-${order.id}`, date: order.createdAt, title: `${order.orderNo} · ${order.productName}`, category: "Sales", type: "income", amount: Number(order.total || 0) })),
    ...expenses.map((expense) => ({ ...expense, date: expense.date, type: "expense" })),
  ].sort((a, b) => new Date(b.date) - new Date(a.date));
  const customers = new Set(orders.map((order) => order.phone)).size;
  const products = new Set(orders.map((order) => order.productId)).size;
  const statusCounts = Object.fromEntries(STATUSES.map((status) => [status, orders.filter((order) => order.status === status).length]));
  const shipmentTotal = Object.values(statusCounts).reduce((sum, count) => sum + count, 0);
  const recentOrders = [...orders]
    .filter((order) => filter === "all" || order.status === filter)
    .filter((order) => `${order.orderNo} ${order.name} ${order.phone} ${order.productName}`.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const monthNames = Array.from({ length: 12 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (11 - index));
    return date;
  });
  const monthlySales = monthNames.map((month) => activeOrders
    .filter((order) => {
      const date = new Date(order.createdAt);
      return date.getFullYear() === month.getFullYear() && date.getMonth() === month.getMonth();
    })
    .reduce((sum, order) => sum + order.total, 0));
  const maxMonthSales = Math.max(...monthlySales, 1);
  const chartPoints = monthlySales.map((value, index) => ({
    x: 24 + index * (432 / 11),
    y: 142 - (value / maxMonthSales) * 112,
  }));
  const chartLine = chartPoints.map((point, index) => `${index ? "L" : "M"}${point.x},${point.y}`).join(" ");
  const chartArea = `${chartLine} L456,150 L24,150 Z`;

  const productTotals = Object.values(activeOrders.reduce((result, order) => {
    const key = order.productId || order.productName;
    if (!result[key]) result[key] = { name: order.productName, total: 0 };
    result[key].total += order.total;
    return result;
  }, {})).sort((a, b) => b.total - a.total).slice(0, 5);
  const maxProductTotal = Math.max(...productTotals.map((item) => item.total), 1);
  const salesCards = [
    { label: "Sales income", value: formatMoney(totalSales), icon: "↗", tone: "violet" },
    { label: "Expenses", value: formatMoney(totalExpenses), icon: "↘", tone: "peach" },
    { label: "Net profit", value: formatMoney(netProfit), icon: "৳", tone: netProfit >= 0 ? "mint" : "peach" },
    { label: "Stock value", value: formatMoney(stockValue), icon: "▤", tone: "blue" },
    { label: "Customers", value: customers.toLocaleString(), icon: "♙", tone: "blue" },
    { label: "Products", value: products.toLocaleString(), icon: "▤", tone: "peach" },
    { label: "Total orders", value: orders.length.toLocaleString(), icon: "▣", tone: "mint" },
  ];

  return (
    <main className="modern-admin">
      <aside className="modern-sidebar">
        <a href="/" className="modern-brand" aria-label="ASIF Essentials home"><img src="/brandin-logo.png" alt="" /><span>ASIF <b>ESSENTIALS</b></span></a>
        <span className="modern-nav-label">WORKSPACE</span>
        <nav className="modern-nav" aria-label="Admin navigation">
          <a className="active" href="#dashboard"><span>◫</span> Dashboard</a>
          <a href="#orders" onClick={() => setFilter("all")}><span>▤</span> Orders <i>{orders.length}</i></a>
          <a href="#expenses"><span>−</span> Expenses <i>{expenses.length}</i></a>
          <a href="#stock"><span>▦</span> Stock</a>
          <a href="#history"><span>◷</span> Income & history</a>
          {STATUSES.filter((status) => status !== "all").map((status) => (
            <button key={status} className={filter === status ? "selected" : ""} onClick={() => { setFilter(status); document.getElementById("orders")?.scrollIntoView({ behavior: "smooth" }); }}>
              <span className={`nav-status-dot ${status}`} /> {status[0].toUpperCase() + status.slice(1)} <i>{statusCounts[status]}</i>
            </button>
          ))}
        </nav>
        <div className="modern-sidebar-bottom">
          <button onClick={load}><span>↻</span> Refresh data</button>
          <button onClick={logout}><span>⇥</span> Log out</button>
        </div>
      </aside>

      <section className="modern-main" id="dashboard">
        <header className="modern-topbar">
          <div><span className="modern-overline">ASIF ESSENTIALS / ADMIN</span><h1>Dashboard</h1></div>
          <div className="modern-top-actions">
            <label className="modern-search"><span>⌕</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search orders or customers" /></label>
            <img className="modern-avatar" src="/admin-avatar.jpg" alt="Admin profile" />
          </div>
        </header>

        <div className="modern-content">
          <section className="modern-metrics" aria-label="Store summary">
            {salesCards.map((card) => (
              <article className={`modern-metric ${card.tone}`} key={card.label}>
                <div><span>{card.label}</span><b>{card.value}</b></div>
                <i aria-hidden="true">{card.icon}</i>
              </article>
            ))}
          </section>

          <section className="modern-analytics-grid">
            <article className="modern-card sales-chart-card">
              <div className="modern-card-heading"><div><h2>Sales statistic</h2><p>Order value over the last 12 months</p></div><span className="modern-period">12 months</span></div>
              <div className="sales-chart">
                <div className="chart-y-labels"><span>{formatMoney(maxMonthSales)}</span><span>{formatMoney(maxMonthSales * .66)}</span><span>{formatMoney(maxMonthSales * .33)}</span><span>৳0</span></div>
                <svg viewBox="0 0 480 170" role="img" aria-label="Monthly order sales chart" preserveAspectRatio="none">
                  <defs><linearGradient id="sales-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#23b26d" stopOpacity=".28" /><stop offset="100%" stopColor="#23b26d" stopOpacity="0" /></linearGradient></defs>
                  {[30, 67, 104, 141].map((y) => <line key={y} x1="24" x2="456" y1={y} y2={y} className="chart-gridline" />)}
                  <path d={chartArea} fill="url(#sales-fill)" />
                  <path d={chartLine} fill="none" stroke="#18a85e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  {chartPoints.map((point, index) => <circle key={index} cx={point.x} cy={point.y} r="3" fill="#fff" stroke="#18a85e" strokeWidth="2" />)}
                </svg>
                <div className="chart-x-labels">{monthNames.map((month) => <span key={`${month.getFullYear()}-${month.getMonth()}`}>{month.toLocaleString("en", { month: "short" })}</span>)}</div>
              </div>
            </article>

            <article className="modern-card shipment-card">
              <div className="modern-card-heading"><div><h2>Shipment status</h2><p>Current order breakdown</p></div><span className="modern-period">Today</span></div>
              <div className="shipment-content">
                <div className="shipment-donut" style={{ background: shipmentTotal ? `conic-gradient(${STATUSES.map((status, index) => {
                  const start = STATUSES.slice(0, index).reduce((sum, key) => sum + statusCounts[key], 0) / shipmentTotal * 100;
                  const end = start + statusCounts[status] / shipmentTotal * 100;
                  return `${STATUS_COLORS[status]} ${start}% ${end}%`;
                }).join(", ")})` : "#e9edf2" }}>
                  <div><b>{shipmentTotal}</b><span>Orders</span></div>
                </div>
                <div className="shipment-legend">
                  {STATUSES.map((status) => <span key={status}><i style={{ background: STATUS_COLORS[status] }} />{status}<b>{statusCounts[status]}</b></span>)}
                </div>
              </div>
            </article>
          </section>

          {financeError && <p className="finance-alert error" role="alert">{financeError}</p>}
          {financeMessage && <p className="finance-alert finance-success" role="status">{financeMessage}</p>}

          <section className="finance-grid">
            <article className="modern-card finance-expense-card" id="expenses">
              <div className="modern-card-heading"><div><h2>Add an expense</h2><p>Save dated costs for your profit and expense history</p></div></div>
              <form className="expense-form" onSubmit={addExpense}>
                <label>Description<input required minLength={2} maxLength={100} value={expenseForm.title} onChange={(event) => setExpenseForm({ ...expenseForm, title: event.target.value })} placeholder="Packaging, transport, ingredients…" /></label>
                <label>Category<select value={expenseForm.category} onChange={(event) => setExpenseForm({ ...expenseForm, category: event.target.value })}><option value="ingredients">Ingredients</option><option value="packaging">Packaging</option><option value="delivery">Delivery</option><option value="salary">Salary</option><option value="utilities">Utilities</option><option value="other">Other</option></select></label>
                <label>Amount (৳)<input type="number" min="0.01" step="0.01" required value={expenseForm.amount} onChange={(event) => setExpenseForm({ ...expenseForm, amount: event.target.value })} placeholder="0.00" /></label>
                <label>Date<input type="date" required value={expenseForm.date} onChange={(event) => setExpenseForm({ ...expenseForm, date: event.target.value })} /></label>
                <button className="btn btn-primary" type="submit">Add expense</button>
              </form>
              <div className="finance-table-scroll">
                <table className="finance-table"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th>Amount</th><th></th></tr></thead><tbody>
                  {expenses.length === 0 && <tr><td colSpan={5} className="modern-empty">No expenses recorded.</td></tr>}
                  {expenses.slice(0, 8).map((expense) => <tr key={expense.id}><td>{expense.date}</td><td>{expense.title}</td><td>{expense.category}</td><td><b>{formatMoney(expense.amount)}</b></td><td><button className="modern-delete" onClick={() => removeExpense(expense.id)} aria-label={`Delete expense ${expense.title}`}>×</button></td></tr>)}
                </tbody></table>
              </div>
            </article>

            <article className="modern-card stock-card" id="stock">
              <div className="modern-card-heading"><div><h2>Inventory stock</h2><p>Update product quantities and category values</p></div><span className="modern-period">Value at selling price</span></div>
              <div className="stock-category-grid">{categoryStock.map((category) => <div className="stock-category" key={category.name}><span>{category.name}</span><b>{category.quantity} units</b><small>{formatMoney(category.value)}</small></div>)}</div>
              {lowStockProducts.length > 0 && <div className="stock-alert" role="status"><b>Restock notice</b><span>{lowStockProducts.map((product) => `${product.name}: ${product.quantity === 0 ? "out of stock" : `${product.quantity} left`}`).join(" · ")}</span></div>}
              <div className="finance-table-scroll">
                <table className="finance-table stock-table"><thead><tr><th>Product</th><th>Category</th><th>Unit value</th><th>Qty</th><th>Alert at</th><th>Stock value</th><th>Availability</th><th></th></tr></thead><tbody>
                  {stockRows.map((product) => {
                    const quantity = Number(stockDrafts[product.id] ?? product.quantity);
                    const lowStockAt = Number(stockThresholds[product.id] ?? product.lowStockAt);
                    const isLow = quantity <= lowStockAt;
                    return <tr key={product.id} className={isLow ? "stock-row-low" : ""}><td><b>{product.name}</b></td><td>{product.category}</td><td>{formatMoney(product.price)}</td><td><input aria-label={`${product.name} stock quantity`} className="stock-quantity-input" type="number" min="0" step="1" value={stockDrafts[product.id] ?? product.quantity} onChange={(event) => setStockDrafts({ ...stockDrafts, [product.id]: event.target.value })} /></td><td><input aria-label={`${product.name} low stock alert level`} className="stock-quantity-input" type="number" min="0" step="1" value={stockThresholds[product.id] ?? product.lowStockAt} onChange={(event) => setStockThresholds({ ...stockThresholds, [product.id]: event.target.value })} /></td><td>{formatMoney(product.price * quantity)}</td><td><span className={`stock-status ${quantity === 0 ? "empty" : isLow ? "low" : "available"}`}>{quantity === 0 ? "Out of stock" : isLow ? "Restock soon" : "Available"}</span></td><td><button className="stock-save-button" disabled={savingStock === product.id} onClick={() => saveStock(product.id)}>{savingStock === product.id ? "Saving…" : "Save"}</button></td></tr>;
                  })}
                </tbody></table>
              </div>
            </article>
          </section>

          <article className="modern-card history-card" id="history">
            <div className="modern-card-heading"><div><h2>Income & expense history</h2><p>Sales income and expenses, sorted by date</p></div><span className="modern-period">Net profit: {formatMoney(netProfit)}</span></div>
            <div className="finance-table-scroll"><table className="finance-table"><thead><tr><th>Date</th><th>Type</th><th>Details</th><th>Category</th><th>Amount</th></tr></thead><tbody>
              {transactions.length === 0 && <tr><td colSpan={5} className="modern-empty">No income or expenses recorded.</td></tr>}
              {transactions.map((transaction) => <tr key={transaction.id}><td>{new Date(transaction.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</td><td><span className={`transaction-type ${transaction.type}`}>{transaction.type}</span></td><td>{transaction.title}</td><td>{transaction.category || "Sales"}</td><td className={transaction.type === "income" ? "income-amount" : "expense-amount"}>{transaction.type === "income" ? "+" : "−"}{formatMoney(transaction.amount)}</td></tr>)}
            </tbody></table></div>
          </article>

          <section className="modern-bottom-grid">
            <article className="modern-card recent-orders-card" id="orders">
              <div className="modern-card-heading recent-heading">
                <div><h2>Recent orders</h2><p>Review orders and update their delivery status</p></div>
                <select className="modern-sort" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filter orders by status">
                  <option value="all">All orders</option>
                  {STATUSES.map((status) => <option key={status} value={status}>{status[0].toUpperCase() + status.slice(1)}</option>)}
                </select>
              </div>
              <div className="modern-orders-scroll">
                <table className="modern-orders-table">
                  <thead><tr><th>Order</th><th>Customer</th><th>Product</th><th>Qty</th><th>Total</th><th>Status</th><th></th></tr></thead>
                  <tbody>
                    {recentOrders.length === 0 && <tr><td colSpan={7} className="modern-empty">No orders found.</td></tr>}
                    {recentOrders.slice(0, 10).map((order) => (
                      <tr key={order.id}>
                        <td><b className="modern-order-id">{order.orderNo}</b><small>{new Date(order.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}</small></td>
                        <td><b>{order.name}</b><small>{order.phone}</small></td>
                        <td>{order.productName}<small className="modern-address">{order.address}</small></td>
                        <td>{order.quantity}</td>
                        <td><b>{formatMoney(order.total)}</b><small>{formatMoney(order.subtotal ?? order.unitPrice * order.quantity)} + 1% {formatMoney(order.serviceFee || 0)} + delivery {formatMoney(order.deliveryFee || 0)} ({order.deliveryZone === "outside_dhaka" ? "outside Dhaka" : "inside Dhaka"})</small></td>
                        <td><select className={`modern-status-select ${order.status}`} value={order.status} onChange={(e) => setStatus(order.id, e.target.value)} aria-label={`Status for order ${order.orderNo}`}>
                          {STATUSES.map((status) => <option key={status} value={status}>{status}</option>)}
                        </select></td>
                        <td><button className="modern-delete" onClick={() => remove(order.id)} aria-label={`Delete order ${order.orderNo}`}>×</button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </article>

            <article className="modern-card product-sales-card">
              <div className="modern-card-heading"><div><h2>Sales overview</h2><p>Sales by product</p></div></div>
              {productTotals.length ? <div className="product-sales-list">
                {productTotals.map((product, index) => <div className="product-sales-row" key={product.name}>
                  <div><span>{product.name}</span><b>{formatMoney(product.total)}</b></div>
                  <div className="product-sales-track"><i className={`product-sales-fill fill-${index + 1}`} style={{ width: `${Math.max(5, product.total / maxProductTotal * 100)}%` }} /></div>
                </div>)}
              </div> : <p className="modern-no-sales">Product sales will appear here when orders arrive.</p>}
            </article>
          </section>
          <footer className="modern-footer">ASIF Essentials <span>•</span> Order management</footer>
        </div>
      </section>
    </main>
  );
}
