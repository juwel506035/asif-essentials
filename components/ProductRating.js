"use client";
import { useState } from "react";

export default function ProductRating({ product }) {
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState(0);
  const [notice, setNotice] = useState("");

  async function rate(rating) {
    if (busy) return;
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, rating }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Rating could not be saved.");
      setSelected(rating);
      setNotice("Rating added");
      window.dispatchEvent(new CustomEvent("product-review-added", { detail: data.review }));
    } catch (error) {
      setNotice(error.message || "Rating could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="product-rating">
      <span className="product-rating-label">Rate this product</span>
      <div className="product-rating-stars" role="group" aria-label={`Rate ${product.name}`}>
        {[1, 2, 3, 4, 5].map((rating) => <button type="button" key={rating} disabled={busy} onClick={() => rate(rating)} aria-label={`${rating} star${rating > 1 ? "s" : ""}`} className={rating <= selected ? "selected" : ""}>★</button>)}
      </div>
      {notice && <span className="product-rating-notice" role="status">{notice}</span>}
    </div>
  );
}
