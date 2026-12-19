const ITEMS = ["Premium Quality Ingredients", "Authentic Taste", "Freshly Prepared Products", "Quality You Can Trust"];

export default function Features() {
  return (
    <section className="feature-strip">
      <div className="container feature-grid">
        {ITEMS.map((t) => (
          <div key={t} className="feature-chip"><i className="dot-o" />{t}</div>
        ))}
      </div>
    </section>
  );
}
