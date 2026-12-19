import { CATEGORIES } from "@/data/products";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <a href="/" aria-label="ASIF Essentials home">
            <img className="footer-brand-logo" src="/brandin-logo.png" alt="ASIF Essentials" />
          </a>
          <p>Premium spices, masalas and pickles made fresh in small batches with carefully selected ingredients. Pure taste, authentic flavor.</p>
          <div className="row socials"><a href="#">Facebook</a><a href="#">Instagram</a><a href="#">YouTube</a></div>
        </div>
        <div>
          <h4 className="serif">Quick Links</h4>
          <a href="/">Home</a><a href="/#products">Products</a><a href="/#about">About Us</a><a href="/#contact">Contact</a>
        </div>
        <div>
          <h4 className="serif">Categories</h4>
          {CATEGORIES.map((c) => <a key={c} href="/#products">{c}</a>)}
        </div>
        <div>
          <h4 className="serif">Contact</h4>
          <p>{process.env.NEXT_PUBLIC_PHONE}</p>
          <p>{process.env.NEXT_PUBLIC_ADDRESS}</p>
        </div>
      </div>
      <div className="container copy">© {new Date().getFullYear()} ASIF Essentials. All rights reserved.</div>
    </footer>
  );
}
