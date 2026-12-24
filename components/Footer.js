import { CATEGORIES } from "@/data/products";

const PHONE = process.env.NEXT_PUBLIC_PHONE || "";
const EMAIL = process.env.NEXT_PUBLIC_EMAIL || "rana.bfe@gmail.com";
const FACEBOOK = process.env.NEXT_PUBLIC_FACEBOOK || "";
const INSTAGRAM = process.env.NEXT_PUBLIC_INSTAGRAM || "";

function ContactIcon({ name }) {
  if (name === "facebook") return <svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M13.5 21v-8.2h2.8l.4-3.2h-3.2v-2c0-.9.3-1.5 1.6-1.5h1.7V3.2c-.3 0-1.4-.2-2.6-.2-2.6 0-4.4 1.6-4.4 4.5v2.1H7v3.2h2.8V21h3.7z" /></svg>;
  if (name === "instagram") return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle className="icon-dot" cx="17.7" cy="6.7" r=".8" /></svg>;
  if (name === "email") return <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></svg>;
  return <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h3l2 5-2 1.5a15 15 0 004.5 4.5L16 12l5 2v3c0 1.1-.9 2-2 2C10.7 19 5 13.3 5 5c0-1.1.9-2 2-2z" /></svg>;
}

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <a href="/" aria-label="ASIF Essentials home">
            <img className="footer-brand-logo" src="/brandin-logo.png" alt="ASIF Essentials" />
          </a>
          <p>Premium spices, masalas and pickles made fresh in small batches with carefully selected ingredients. Pure taste, authentic flavor.</p>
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
          <div className="footer-contact-list">
            {PHONE && <a className="footer-contact-item" href={`tel:${PHONE.replace(/[^+\d]/g, "")}`}><span className="footer-contact-icon"><ContactIcon name="phone" /></span><span><small>Phone</small><b>{PHONE}</b></span></a>}
            {EMAIL && <a className="footer-contact-item" href={`mailto:${EMAIL}`}><span className="footer-contact-icon"><ContactIcon name="email" /></span><span><small>Email</small><b>{EMAIL}</b></span></a>}
            <div className="footer-social-icons" aria-label="Social media">
              {FACEBOOK ? <a href={FACEBOOK} target="_blank" rel="noreferrer" aria-label="Facebook"><ContactIcon name="facebook" /></a> : <span aria-label="Facebook"><ContactIcon name="facebook" /></span>}
              {INSTAGRAM ? <a href={INSTAGRAM} target="_blank" rel="noreferrer" aria-label="Instagram"><ContactIcon name="instagram" /></a> : <span aria-label="Instagram"><ContactIcon name="instagram" /></span>}
            </div>
            <p className="footer-address">{process.env.NEXT_PUBLIC_ADDRESS}</p>
          </div>
        </div>
      </div>
      <div className="container copy">© {new Date().getFullYear()} ASIF Essentials. All rights reserved.</div>
    </footer>
  );
}
