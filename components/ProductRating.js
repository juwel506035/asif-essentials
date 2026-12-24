"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { loadReviews } from "./reviewStore";

export default function ProductRating({ product }) {
  const [notice, setNotice] = useState("");
  const [summary, setSummary] = useState({ count: 0, average: 0 });
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [name, setName] = useState("");
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const noticeTimer = useRef(null);

  useEffect(() => () => clearTimeout(noticeTimer.current), []);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [open]);

  useEffect(() => {
    let active = true;
    const updateSummary = (items) => {
      const productReviews = items.filter((review) => review.productId === product.id);
      const total = productReviews.reduce((sum, review) => sum + Number(review.rating || 0), 0);
      setSummary({ count: productReviews.length, average: productReviews.length ? total / productReviews.length : 0 });
    };
    loadReviews().then((items) => { if (active) updateSummary(items); });
    const handleReview = (event) => {
      if (event.detail?.productId !== product.id) return;
      setSummary((current) => ({
        count: current.count + 1,
        average: (current.average * current.count + Number(event.detail.rating)) / (current.count + 1),
      }));
    };
    window.addEventListener("product-review-added", handleReview);
    return () => {
      active = false;
      window.removeEventListener("product-review-added", handleReview);
    };
  }, [product.id]);

  async function submitRating(event) {
    event.preventDefault();
    setBusy(true);
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, rating, name, message: comment }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Rating could not be saved.");
      setOpen(false);
      setName("");
      setComment("");
      setNotice(comment.trim() ? "Thanks for your review!" : "Thanks for your rating!");
      clearTimeout(noticeTimer.current);
      noticeTimer.current = setTimeout(() => setNotice(""), 3000);
      window.dispatchEvent(new CustomEvent("product-review-added", { detail: data.review }));
    } catch (error) {
      setNotice(error.message || "Rating could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <div className="product-rating">
        <span className="product-rating-label">Rate this product</span>
        <div className="product-rating-stars" role="group" aria-label={`Rate ${product.name}`}>
          {[1, 2, 3, 4, 5].map((value) => <button type="button" key={value} onClick={() => { setRating(value); setNotice(""); setOpen(true); }} aria-label={`${value} star${value > 1 ? "s" : ""}`}>★</button>)}
        </div>
        {summary.count > 0 && <span className="product-rating-summary"><span aria-hidden="true">★</span> {summary.average.toFixed(1)} · {summary.count} {summary.count === 1 ? "rating" : "ratings"}</span>}
        {notice && <span className="product-rating-notice" role="status">{notice}</span>}
      </div>
      {open && typeof document !== "undefined" && createPortal(<div className="rating-modal-overlay" onMouseDown={(event) => { if (event.target === event.currentTarget && !busy) setOpen(false); }}>
        <form className="rating-modal" role="dialog" aria-modal="true" aria-labelledby="rating-modal-title" onSubmit={submitRating}>
          <button className="rating-modal-close" type="button" onClick={() => setOpen(false)} disabled={busy} aria-label="Close">×</button>
          <span className="pill">Product Review</span>
          <h3 id="rating-modal-title" className="serif">Review {product.name}</h3>
          <label>Your Name<input required minLength={2} maxLength={60} value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" autoFocus /></label>
          <label>Your Rating<div className="rating-modal-stars">{[1, 2, 3, 4, 5].map((value) => <button key={value} type="button" onClick={() => setRating(value)} className={value <= rating ? "selected" : ""} aria-label={`${value} star${value > 1 ? "s" : ""}`}>★</button>)}</div></label>
          <label>Comment <span className="muted small">(optional)</span><textarea maxLength={300} rows={3} value={comment} onChange={(event) => setComment(event.target.value)} placeholder="This product was excellent" /></label>
          {notice && <p className="rating-modal-notice" role="status">{notice}</p>}
          <button className="btn btn-primary full" type="submit" disabled={busy}>{busy ? "Submitting…" : "Submit Rating"}</button>
        </form>
      </div>, document.body)}
    </>
  );
}
