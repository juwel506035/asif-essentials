"use client";
import { useEffect, useState } from "react";
import { PRODUCTS } from "@/data/products";

function Stars({ rating }) {
  return <span className="review-stars" aria-label={`${rating} out of 5 stars`}>{"★".repeat(rating)}{"☆".repeat(5 - rating)}</span>;
}

export default function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState({ name: "", rating: 5, message: "", productId: PRODUCTS[0].id });
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const productId = new URLSearchParams(window.location.search).get("reviewProduct");
    if (PRODUCTS.some((product) => product.id === productId)) setForm((current) => ({ ...current, productId }));
    fetch("/api/reviews")
      .then((response) => response.ok ? response.json() : [])
      .then((items) => { if (Array.isArray(items)) setReviews(items); })
      .catch(() => {});
  }, []);

  async function submitReview(event) {
    event.preventDefault();
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save your review.");
      setReviews((current) => [data.review, ...current]);
      setForm({ name: "", rating: 5, message: "", productId: PRODUCTS[0].id });
      setNotice("Thank you! Your review has been added.");
    } catch (error) {
      setNotice(error.message || "Could not save your review. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section id="reviews" className="section reviews-section">
      <div className="container">
        <div className="section-heading center">
          <span className="pill">Customer Reviews</span>
          <h2 className="serif h2">What Our Customers Say</h2>
          <p className="muted narrow">Tried our products? Share your experience with us.</p>
        </div>
        <form id="review-form" className="review-form" onSubmit={submitReview}>
            <h3 className="serif">Leave a review</h3>
            <label>Product<select required value={form.productId} onChange={(e) => setForm({ ...form, productId: e.target.value })}>{PRODUCTS.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}</select></label>
            <label>Your Name<input required minLength={2} maxLength={60} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" /></label>
            <label>Your Rating<select value={form.rating} onChange={(e) => setForm({ ...form, rating: Number(e.target.value) })}><option value={5}>5 stars — Excellent</option><option value={4}>4 stars — Good</option><option value={3}>3 stars — Okay</option><option value={2}>2 stars — Could be better</option><option value={1}>1 star — Poor</option></select></label>
            <label>Your Review<textarea required minLength={5} maxLength={1000} rows={4} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Tell us about your experience" /></label>
            <button className="btn btn-primary full" disabled={busy}>{busy ? "Submitting…" : "Submit Review"}</button>
            {notice && <p className="review-notice" role="status">{notice}</p>}
          </form>
        <div className="review-marquee" aria-label="Customer product reviews">
          {reviews.length ? <div className="review-marquee-track" aria-live="polite">
            {[0, 1].map((copy) => <div className="review-marquee-group" key={copy} aria-hidden={copy === 1}>
              {reviews.map((review) => <article className="review-card" key={`${copy}-${review.id}`}>
                <div className="review-card-top"><strong>{review.name}</strong><Stars rating={review.rating} /></div>
                <span className="review-product-name">{review.productName || "ASIF Essentials"}</span>
                <p>{review.message}</p>
                <time dateTime={review.createdAt}>{new Date(review.createdAt).toLocaleDateString()}</time>
              </article>)}
            </div>)}
          </div> : <p className="reviews-empty">Be the first to leave a product review.</p>}
        </div>
      </div>
    </section>
  );
}
