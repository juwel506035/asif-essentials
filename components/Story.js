const POINTS = [
  ["Carefully selected ingredients", "chosen for aroma, color and purity."],
  ["Prepared fresh", "in small batches to lock in flavor."],
  ["Quality you can trust", "in every pack, every time."],
];

export default function Story() {
  return (
    <section id="about" className="story">
      <div className="container story-grid">
        <div className="story-card">
          <span className="quote">“</span>
          <p className="serif">Great food begins with honest ingredients.</p>
        </div>
        <div>
          <span className="pill">Our Story</span>
          <h2 className="serif h2 left">Made with Care, Packed with Flavor</h2>
          <p className="muted">We started with a simple idea: everyday cooking deserves spices that taste the way they should. Every blend is prepared in small batches, using carefully selected ingredients and traditional methods, so the aroma and flavor reach your kitchen exactly as intended.</p>
          <ul className="ticks">
            {POINTS.map(([b, t]) => (
              <li key={b}><i>✓</i><span><b>{b}</b> {t}</span></li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
