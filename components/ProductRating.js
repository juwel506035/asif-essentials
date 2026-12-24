"use client";
import { useEffect, useRef, useState } from "react";
import { loadReviews } from "./reviewStore";

export default function ProductRating({ product }) {
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState(0);
  const [notice, setNotice] = useState("");
  const [summary, setSummary] = useState({ count: 0, average: 0 });
  const [reviewId, setReviewId] = useState("");
  const [comment, setComment] = useState("");
  const [savingComment, setSavingComment] = useState(false);
  const noticeTimer = useRef(null);

  useEffect(() => () => clearTimeout(noticeTimer.current), []);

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
      setReviewId(data.review.id);
      setNotice("Rating added");
      clearTimeout(noticeTimer.current);
      noticeTimer.current = setTimeout(() => setNotice(""), 3000);
      window.dispatchEvent(new CustomEvent("product-review-added", { detail: data.review }));
    } catch (error) {
      setNotice(error.message || "Rating could not be saved.");
    } finally {
      setBusy(false);
    }
  }

  async function saveComment(event) {
    event.preventDefault();
    setSavingComment(true);
    setNotice("");
    try {
      const response = await fetch("/api/reviews", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: reviewId, message: comment }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Comment could not be saved.");
      setComment("");
      setReviewId("");
      setNotice("Comment added");
      window.dispatchEvent(new CustomEvent("product-review-updated", { detail: data.review }));
      clearTimeout(noticeTimer.current);
      noticeTimer.current = setTimeout(() => setNotice(""), 3000);
    } catch (error) {
      setNotice(error.message || "Comment could not be saved.");
    } finally {
      setSavingComment(false);
    }
  }

  return (
    <div className="product-rating">
      <span className="product-rating-label">Rate this product</span>
      <div className="product-rating-stars" role="group" aria-label={`Rate ${product.name}`}>
        {[1, 2, 3, 4, 5].map((rating) => <button type="button" key={rating} disabled={busy} onClick={() => rate(rating)} aria-label={`${rating} star${rating > 1 ? "s" : ""}`} className={rating <= selected ? "selected" : ""}>★</button>)}
      </div>
      {summary.count > 0 && <span className="product-rating-summary"><span aria-hidden="true">★</span> {summary.average.toFixed(1)} · {summary.count} {summary.count === 1 ? "rating" : "ratings"}</span>}
      {reviewId && <form className="product-rating-comment" onSubmit={saveComment}><input aria-label={`Optional comment for ${product.name}`} value={comment} onChange={(event) => setComment(event.target.value)} minLength={3} maxLength={300} placeholder="Add a comment (optional)" /><button type="submit" disabled={savingComment || comment.trim().length < 3}>{savingComment ? "Saving…" : "Add comment"}</button></form>}
      {notice && <span className="product-rating-notice" role="status">{notice}</span>}
    </div>
  );
}
