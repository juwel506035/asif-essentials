const ITEMS = [
  ["✦", "Premium Quality Ingredients", "Only carefully selected raw materials make it into our blends."],
  ["♥", "Authentic Taste", "Traditional recipes that bring back the flavor of home cooking."],
  ["✿", "Freshly Prepared Products", "Small batches, prepared fresh to keep aroma and color at their best."],
  ["✓", "Quality You Can Trust", "Consistent standards from sourcing to packaging, every time."],
];

export default function WhyChoose() {
  return (
    <section id="why" className="section why-section">
      <div className="container">
      <div className="section-heading center">
        <span className="pill">Why Choose Us</span>
        <h2 className="serif h2">A Promise in Every Pack</h2>
        <p className="muted">Four reasons customers keep coming back to our table.</p>
      </div>
      <div className="why-grid">
        {ITEMS.map(([icon, t, d]) => (
          <div key={t} className="why-card">
            <div className="icon">{icon}</div>
            <h3 className="serif card-title">{t}</h3>
            <p className="muted small">{d}</p>
          </div>
        ))}
      </div>
      </div>
    </section>
  );
}
