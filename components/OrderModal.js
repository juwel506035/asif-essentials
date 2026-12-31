"use client";
import { useState, useEffect } from "react";

export default function OrderModal({ product, onClose }) {
  const [form, setForm] = useState({ name: "", phone: "", address: "", quantity: 1, deliveryZone: "inside_dhaka" });
  const [state, setState] = useState("idle"); // idle | loading | done
  const [error, setError] = useState("");
  const [orderNo, setOrderNo] = useState("");

  const subtotal = product.price * Number(form.quantity);
  const serviceFee = Math.round(subtotal * 0.01);
  const deliveryFee = form.deliveryZone === "outside_dhaka" ? 120 : 60;
  const total = subtotal + serviceFee + deliveryFee;
  const set = (k) => (e) => setForm((current) => ({ ...current, [k]: e.target.value }));
  const adjustQuantity = (change) => setForm((current) => ({
    ...current,
    quantity: Math.min(10, Math.max(1, Number(current.quantity) + change)),
  }));

  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [onClose]);

  async function submit(e) {
    e.preventDefault();
    setError(""); setState("loading");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, quantity: Number(form.quantity), productId: product.id }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data) {
        throw new Error(data?.error || "The server could not save your order. Please try again later.");
      }
      setOrderNo(data.orderNo); setState("done");
    } catch (err) {
      setError(err.message); setState("idle");
    }
  }

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="Close">×</button>

        {state === "done" ? (
          <div className="center success">
            <div className="check">✓</div>
            <h3 className="serif h3">Order received</h3>
            <p className="muted">Your order number is <b>{orderNo}</b>. We will call {form.phone} to confirm.</p>
            <button className="btn btn-primary" onClick={onClose}>Done</button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <h3 className="serif h3">Order {product.name}</h3>
            <p className="muted small">Fill in your details and we will call to confirm.</p>

            <label>Your Name
              <input required value={form.name} onChange={set("name")} placeholder="Your full name" />
            </label>
            <label>Phone Number
              <input required type="tel" value={form.phone} onChange={set("phone")} placeholder="01XXXXXXXXX" />
            </label>
            <label>Delivery Address
              <textarea required rows={3} value={form.address} onChange={set("address")} placeholder="House, road, area, city" />
            </label>
            <label>Delivery Area
              <select value={form.deliveryZone} onChange={set("deliveryZone")}>
                <option value="inside_dhaka">Inside Dhaka · Tk 60</option>
                <option value="outside_dhaka">Outside Dhaka · Tk 120</option>
              </select>
            </label>
            <label>Quantity
              <span className="quantity-stepper">
                <button type="button" className="quantity-stepper-button" onClick={() => adjustQuantity(-1)} disabled={Number(form.quantity) <= 1} aria-label="Decrease quantity">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" /></svg>
                </button>
                <output className="quantity-stepper-value" aria-live="polite">{form.quantity}</output>
                <button type="button" className="quantity-stepper-button" onClick={() => adjustQuantity(1)} disabled={Number(form.quantity) >= 10} aria-label="Increase quantity">
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg>
                </button>
              </span>
            </label>

            <div className="summary">
              <div><span>Subtotal ({form.quantity} × unit price)</span><span>৳ {subtotal}</span></div>
              <div><span>Service charge (1%)</span><span>৳ {serviceFee}</span></div>
              <div><span>Delivery</span><span>৳ {deliveryFee}</span></div>
              <div><span>Unit price</span><span>৳ {product.price}</span></div>
              <div className="total"><span>Total</span><span>৳ {total}</span></div>
            </div>

            {error && <p className="error">{error}</p>}
            <button className="btn btn-primary full" disabled={state === "loading"}>
              {state === "loading" ? "Sending..." : `Place order · ৳ ${total}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
