"use client";
import { useEffect, useState } from "react";

export default function Reviews() {
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    fetch("/api/reviews")
      .then((response) => response.ok ? response.json() : [])
      .then((items) => { if (Array.isArray(items)) setReviews(items); })
      .catch(() => {});
    const handleReview = (event) => setReviews((current) => [event.detail, ...current]);
    const handleReviewUpdate = (event) => setReviews((current) => current.map((review) => review.id === event.detail.id ? event.detail : review));
    window.addEventListener("product-review-added", handleReview);
    window.addEventListener("product-review-updated", handleReviewUpdate);
    return () => {
      window.removeEventListener("product-review-added", handleReview);
      window.removeEventListener("product-review-updated", handleReviewUpdate);
    };
  }, []);

  return (
    <section id="reviews" className="section reviews-section">
      <div className="container">
        <div className="section-heading center">
          <span className="pill">Customer Reviews</span>
          <h2 className="serif h2">Product Ratings</h2>
          <p className="muted narrow">See what customers think about our products.</p>
        </div>
        <div className="review-marquee" aria-label="Customer product ratings">
          {reviews.length ? <div className={`review-marquee-track${reviews.length > 4 ? " is-moving" : ""}`}>
            {(reviews.length > 4 ? [0, 1] : [0]).map((copy) => <div className="review-marquee-group" key={copy} aria-hidden={copy === 1}>
              {reviews.map((review) => <article className="review-card" key={`${copy}-${review.id}`}>
                <strong>{review.name || "Customer"}</strong>
                <span className="review-product-name">{review.productName || "ASIF Essentials"}</span>
                <div className="review-stars" aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</div>
                {review.message && !/^Rated \d+ out of 5 stars$/.test(review.message) && <p className="review-comment">“{review.message}”</p>}
                <time dateTime={review.createdAt}>{new Date(review.createdAt).toLocaleDateString()}</time>
              </article>)}
            </div>)}
          </div> : <p className="reviews-empty">Product ratings will appear here.</p>}
        </div>
      </div>
    </section>
  );
}
