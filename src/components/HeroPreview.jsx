import { useContent } from "../content/ContentContext.jsx";
import { safeImageSrc } from "../content/safe.js";

export default function HeroPreview() {
  const { content } = useContent();
  const hero = content.home.hero;
  const portrait = safeImageSrc(hero.portraitSrc, "/hero/hero-portrait.webp");

  return (
    <section className="preview-hero" aria-label="SafeHyre recruitment overview preview">
      <div className="preview-hero__inner">
        <div className="preview-hero__frame">
          <img
            src={portrait}
            alt={hero.portraitAlt}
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
                {hero.cardBrandSafe}
                <span>{hero.cardBrandHyre}</span>
              </p>
              <p className="preview-card__kicker">{hero.cardKicker}</p>
            </div>
            <h1 className="preview-card__title">{hero.cardTitle}</h1>
            <p className="preview-card__lede">{hero.cardLede}</p>

            <div className="preview-card__stats">
              {(hero.stats || []).map((stat) => (
                <div className="preview-stat" key={stat.label}>
                  <span>{stat.label}</span>
                  <strong>{stat.value}</strong>
                </div>
              ))}
            </div>

            <ul className="preview-card__checks">
              {(hero.checks || []).map((item) => (
                <li key={item.label}>
                  <span>{item.label}</span>
                  <em>{item.status}</em>
                </li>
              ))}
            </ul>
          </article>

          <p className="preview-hero__badge">{hero.badge}</p>
        </div>
      </div>
    </section>
  );
}
