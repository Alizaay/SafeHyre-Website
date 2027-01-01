import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useContent } from "../content/ContentContext.jsx";
import { galleryFromImages } from "../content/media.js";
import { safeImageSrc } from "../content/safe.js";

export default function HeroPreview() {
  const { content } = useContent();
  const hero = content.home.hero;
  const portraits = galleryFromImages(
    hero.portraits,
    hero.portraitSrc || "/hero/hero-portrait.webp",
    hero.portraitAlt,
  );
  const [index, setIndex] = useState(0);
  const [lockedHeight, setLockedHeight] = useState(0);
  const mediaRef = useRef(null);
  const many = portraits.length > 1;

  useEffect(() => {
    setIndex(0);
    setLockedHeight(0);
  }, [portraits.map((item) => item.src).join("|")]);

  useEffect(() => {
    if (!many || !mediaRef.current) return undefined;
    const lock = () => {
      if (window.innerWidth > 1023) {
        setLockedHeight(0);
        return;
      }
      const photo = mediaRef.current?.querySelector(".preview-hero__photo");
      if (!photo) return;
      const height = Math.round(photo.getBoundingClientRect().height);
      if (height > 0) setLockedHeight((current) => current || height);
    };
    lock();
    window.addEventListener("resize", lock);
    return () => window.removeEventListener("resize", lock);
  }, [many, portraits.length]);
  const current = portraits[Math.min(index, Math.max(portraits.length - 1, 0))] || {
    src: safeImageSrc(hero.portraitSrc, "/hero/hero-portrait.webp"),
    alt: hero.portraitAlt || "",
  };
  const go = (dir) => setIndex((value) => (value + dir + portraits.length) % portraits.length);

  const photo = (
    <img
      src={current.src}
      alt={current.alt || hero.portraitAlt || ""}
      className="preview-hero__photo"
      width="864"
      height="1152"
      decoding="async"
      fetchPriority="high"
      onLoad={() => {
        if (!many || window.innerWidth > 1023 || !mediaRef.current) return;
        const photo = mediaRef.current.querySelector(".preview-hero__photo");
        const height = Math.round(photo?.getBoundingClientRect().height || 0);
        if (height > 0) setLockedHeight((current) => current || height);
      }}
    />
  );

  return (
    <section className="preview-hero" aria-label="SafeHyre recruitment overview preview">
      <div className="preview-hero__inner">
        <div className="preview-hero__frame">
          {many ? (
            <div
              className={`preview-hero__media${lockedHeight ? " is-locked" : ""}`}
              ref={mediaRef}
              style={lockedHeight ? { height: `${lockedHeight}px` } : undefined}
            >
              {photo}
              <button
                type="button"
                className="preview-hero__arrow preview-hero__arrow--prev"
                onClick={() => go(-1)}
                aria-label="Back"
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="preview-hero__arrow preview-hero__arrow--next"
                onClick={() => go(1)}
                aria-label="Forward"
              >
                <ChevronRight size={16} />
              </button>
            </div>
          ) : (
            photo
          )}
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
