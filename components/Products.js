"use client";
import { useState, useMemo } from "react";
import { PRODUCTS, CATEGORIES } from "@/data/products";
import ProductCard from "./ProductCard";
import OrderModal from "./OrderModal";

const PER_PAGE = 6;

export default function Products() {
  const [cat, setCat] = useState("All");
  const [page, setPage] = useState(0);
  const [orderFor, setOrderFor] = useState(null);

  const list = useMemo(() => (cat === "All" ? PRODUCTS : PRODUCTS.filter((p) => p.category === cat)), [cat]);
  const pages = Math.ceil(list.length / PER_PAGE);
  const shown = list.slice(page * PER_PAGE, page * PER_PAGE + PER_PAGE);

  return (
    <section id="products" className="section products-section">
      <div className="container">
      <div className="section-heading center">
        <span className="pill">Our Products</span>
        <h2 className="serif h2">Taste the Difference</h2>
        <p className="muted narrow">Browse our full range and send an order inquiry in seconds. We will contact you to confirm.</p>
      </div>

      <div className="chips">
        {["All", ...CATEGORIES].map((c) => (
          <button key={c} className={c === cat ? "chip on" : "chip"} onClick={() => { setCat(c); setPage(0); }}>{c}</button>
        ))}
      </div>

      <div className="product-grid">
        {shown.map((p) => <ProductCard key={p.id} product={p} onOrder={() => setOrderFor(p)} />)}
      </div>

      {pages > 1 && (
        <div className="center">
          <button className="btn btn-outline" onClick={() => setPage((page + 1) % pages)}>
            {page + 1 < pages ? "Next ›" : "Back to start"}
          </button>
        </div>
      )}

      {orderFor && <OrderModal product={orderFor} onClose={() => setOrderFor(null)} />}
      </div>
    </section>
  );
}
