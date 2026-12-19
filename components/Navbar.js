"use client";
import { useState } from "react";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="nav">
      <div className="container nav-inner">
        <a href="/" className="logo-box" aria-label="ASIF Essentials home">
          <img src="/brandin-logo.png" alt="ASIF Essentials — প্রতিটি পরিবারের সুস্বাস্থ্য, নিরাপদ খাদ্যের নিশ্চয়তা" />
        </a>
        <button
          className={`mobile-menu-toggle${menuOpen ? " open" : ""}`}
          type="button"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span /><span /><span />
        </button>
        <nav id="primary-navigation" className={`nav-links${menuOpen ? " mobile-open" : " mobile-closed"}`}>
          <a href="/#products" onClick={() => setMenuOpen(false)}>Products</a>
          <a href="/#about" onClick={() => setMenuOpen(false)}>About</a>
          <a href="/#why" onClick={() => setMenuOpen(false)}>Why Us</a>
          <a href="/#contact" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>Contact Us</a>
        </nav>
      </div>
    </header>
  );
}
