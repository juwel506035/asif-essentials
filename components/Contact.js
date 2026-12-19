"use client";
import { useState } from "react";

const WA = process.env.NEXT_PUBLIC_WHATSAPP;
const PHONE = process.env.NEXT_PUBLIC_PHONE;
const ADDRESS = process.env.NEXT_PUBLIC_ADDRESS;

export default function Contact() {
  const [f, setF] = useState({ name: "", contact: "", message: "" });
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  // Message WhatsApp e pathano hoy
  function send(e) {
    e.preventDefault();
    const text = `Hello ASIF Essentials,%0AName: ${encodeURIComponent(f.name)}%0AContact: ${encodeURIComponent(f.contact)}%0A${encodeURIComponent(f.message)}`;
    window.open(`https://wa.me/${WA}?text=${text}`, "_blank");
  }

  return (
    <section id="contact" className="section contact-section">
      <div className="container">
      <div className="section-heading center">
        <span className="pill">Get in Touch</span>
        <h2 className="serif h2">We would love to hear from you</h2>
        <p className="muted narrow">Questions, bulk orders or custom requests? Reach out and we will reply quickly.</p>
      </div>
      <div className="contact-grid">
        <div className="contact-info">
          <h3 className="serif">Contact Information</h3>
          <small>PHONE</small><p>{PHONE}</p>
          <small>BUSINESS ADDRESS</small><p>{ADDRESS}</p>
          <a className="btn btn-white" href={`https://wa.me/${WA}`} target="_blank" rel="noreferrer">Chat on WhatsApp</a>
          <div className="row socials">
            <a href="#">Facebook</a><a href="#">Instagram</a><a href="#">YouTube</a>
          </div>
        </div>
        <form className="contact-form" onSubmit={send}>
          <label>Your Name<input required value={f.name} onChange={set("name")} placeholder="Your full name" /></label>
          <label>Phone or Email<input required value={f.contact} onChange={set("contact")} placeholder="How can we reach you?" /></label>
          <label>Message<textarea required rows={4} value={f.message} onChange={set("message")} placeholder="Tell us how we can help" /></label>
          <button className="btn btn-primary full">Send Message</button>
        </form>
      </div>
      </div>
    </section>
  );
}
