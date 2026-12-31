"use client";
import { useCallback, useEffect, useState } from "react";

const SLIDES = [
  "/hero/cumin-powder-promo.jpeg",
  "/hero/spice-assortment-promo.jpeg",
  "/hero/garam-masala-promo.jpeg",
  "/hero/coriander-cooking-promo.jpeg",
  "/hero/chili-powder-promo.jpeg",
];

export default function Hero() {
  const [i, setI] = useState(0);
  const [previous, setPrevious] = useState(null);
  const [transitioning, setTransitioning] = useState(false);

  const showSlide = useCallback((next) => {
    if (next === i) return;
    setPrevious(i);
    setI(next);
    setTransitioning(true);
  }, [i]);

  useEffect(() => {
    const timer = setInterval(() => showSlide((i + 1) % SLIDES.length), 7000);
    return () => clearInterval(timer);
  }, [i, showSlide]);

  useEffect(() => {
    if (!transitioning) return;
    const timer = setTimeout(() => {
      setPrevious(null);
      setTransitioning(false);
    }, 1250);
    return () => clearTimeout(timer);
  }, [i, transitioning]);

  const go = (d) => showSlide((i + d + SLIDES.length) % SLIDES.length);

  return (
    <section className="hero">
      <div className="container hero-grid">
        <div>
          <span className="pill pill-bn">প্রতিটি পরিবারের জন্য নিরাপদ ও খাঁটি খাবারের নিশ্চয়তা</span>
          <h1 className="serif hero-title">Hand-ground blends for rich everyday cooking.</h1>
          <p className="muted">Garam, meat and biryani masala made in small batches, so every dish tastes like home.</p>
          <div className="row">
            <a href="#products" className="btn btn-primary">Shop Masala</a>
            <a href="#contact" className="btn btn-light">Contact Us</a>
          </div>
        </div>
        <div className="slider">
          {previous !== null && (
            <div className="slide-img slide-img-out" style={{ backgroundImage: `url(${SLIDES[previous]})` }} />
          )}
          <div key={SLIDES[i]} className="slide-img slide-img-in" style={{ backgroundImage: `url(${SLIDES[i]})` }} />
          <button className="arrow left" onClick={() => go(-1)} aria-label="Previous">‹</button>
          <button className="arrow right" onClick={() => go(1)} aria-label="Next">›</button>
          <span className="badge"><i /> Premium Quality</span>
        </div>
      </div>
      <div className="dots">
        {SLIDES.map((_, n) => (
          <button key={n} className={n === i ? "dot on" : "dot"} onClick={() => showSlide(n)} aria-label={`Slide ${n + 1}`} />
        ))}
      </div>
    </section>
  );
}
