import Link from "next/link";
import ProductRating from "./ProductRating";

export default function ProductCard({ product: p, onOrder }) {
  return (
    <article className="card">
      <div className="card-img" style={{ backgroundImage: `url(${p.image})` }}>
        <span className="tag">{p.category}</span>
      </div>
      <div className="card-body">
        <h3 className="serif card-title">{p.name}</h3>
        <div className="price">৳ {p.price}</div>
        <p className="muted small">{p.desc}</p>
        <div className="row">
          <button className="btn btn-primary grow" onClick={onOrder}>Order Now</button>
          <Link className="btn btn-outline btn-sm" href={`/products/${p.id}`}>Details</Link>
        </div>
        <ProductRating product={p} />
      </div>
    </article>
  );
}
