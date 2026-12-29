export default function HeroPreview() {
  return (
    <section className="preview-hero" aria-label="SafeHyre recruitment overview preview">
      <div className="preview-hero__inner">
        <div className="preview-hero__frame">
          <img
            src="/hero/hero-portrait.webp"
            alt="A hiring manager smiling, relaxed after recruitment checks are complete"
            className="preview-hero__photo"
            width="864"
            height="1152"
            decoding="async"
            fetchPriority="high"
          />
          <div className="preview-hero__wash" aria-hidden="true" />

          <article className="preview-card">
            <div className="preview-card__top">
              <p className="preview-card__brand">
                Safe<span>Hyre</span>
              </p>
              <p className="preview-card__kicker">Recruitment workspace</p>
            </div>
            <h1 className="preview-card__title">Recruitment overview</h1>
            <p className="preview-card__lede">A clearer view of your recruitment checks.</p>

            <div className="preview-card__stats">
              <div className="preview-stat">
                <span>Checks completed</span>
                <strong>12 of 12</strong>
              </div>
              <div className="preview-stat">
                <span>Outstanding tasks</span>
                <strong>0</strong>
              </div>
            </div>

            <ul className="preview-card__checks">
              <li>
                <span>DBS check</span>
                <em>Complete</em>
              </li>
              <li>
                <span>References</span>
                <em>Received</em>
              </li>
              <li>
                <span>Right to work</span>
                <em>Verified</em>
              </li>
            </ul>
          </article>

          <p className="preview-hero__badge">Illustrative software preview</p>
        </div>
      </div>
    </section>
  );
}
