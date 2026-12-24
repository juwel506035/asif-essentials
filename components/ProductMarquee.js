import { PRODUCTS } from "@/data/products";

export default function ProductMarquee() {
  return (
    <section className="product-marquee" aria-label="Explore our products">
      <div className="container product-marquee-shell">
        <div className="product-marquee-track">
          {[0, 1].map((copy) => (
            <div className="product-marquee-group" key={copy} aria-hidden={copy === 1}>
              {PRODUCTS.map((product) => (
                <a className="marquee-product" href={`/products/${product.id}`} key={product.id} tabIndex={copy === 1 ? -1 : undefined}>
                  <img src={product.image} alt={copy === 0 ? product.name : ""} />
                  <span>{product.name}</span>
                </a>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
