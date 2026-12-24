"use client";
import { useState } from "react";
import Link from "next/link";
import OrderModal from "./OrderModal";

export default function ProductDetail({ product }) {
  const [ordering, setOrdering] = useState(false);

  return (
    <>
      <section className="product-detail-grid">
        <div
          className="product-detail-image"
          role="img"
          aria-label={product.name}
          style={{ backgroundImage: `url("${product.image}")` }}
        >
          <span className="product-detail-tag">{product.category}</span>
        </div>
        <div className="product-detail-copy">
          <span className="pill">ASIF Essentials</span>
          <h1 className="serif">{product.name}</h1>
          <p className="product-detail-price">৳ {product.price}</p>
          <p className="product-detail-description">{product.desc}</p>
          <div className="product-detail-points">
            <div><span>✓</span> Carefully selected ingredients</div>
            <div><span>✓</span> Prepared in small batches</div>
            <div><span>✓</span> Easy ordering with direct confirmation</div>
          </div>
          <div className="product-detail-actions">
            <button className="btn btn-primary" onClick={() => setOrdering(true)}>Order this product</button>
            <Link className="btn btn-light" href="/#products">Browse all products</Link>
            <Link className="btn btn-outline" href={`/?reviewProduct=${product.id}#reviews`}>Review this product</Link>
          </div>
        </div>
      </section>
      <section className="product-benefits" aria-labelledby="product-benefits-title">
        <div className="product-benefits-heading">
          <span className="pill">Why you’ll love it</span>
          <h2 className="serif" id="product-benefits-title">A little more goodness in every dish</h2>
          <p className="muted">Discover what makes {product.name} a useful addition to your kitchen.</p>
        </div>
        <div className="product-benefits-grid">
          {product.benefits.map((benefit, index) => (
            <article className="product-benefit-card" key={benefit.title}>
              <span className="product-benefit-number">0{index + 1}</span>
              <h3 className="serif">{benefit.title}</h3>
              <p className="muted">{benefit.text}</p>
            </article>
          ))}
        </div>
      </section>
      {ordering && <OrderModal product={product} onClose={() => setOrdering(false)} />}
    </>
  );
}
