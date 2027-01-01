import { useEffect, useRef, useState } from "react";
import { useContent } from "../content/ContentContext.jsx";
import { galleryFromImages } from "../content/media.js";
import { safeImageSrc } from "../content/safe.js";

const SLIDE_MS = 4500;

function BrandText({ value }) {
  const text = String(value || "SafeHyre");
  if (text.endsWith("Hyre") && text.length > 4) {
    return (
      <>
        {text.slice(0, -4)}
        <span>Hyre</span>
      </>
    );
  }
  return text;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  return reduced;
}

export default function HeroPreview() {
  const { content } = useContent();
  const hero = content.home.hero;
  const portraits = galleryFromImages(
    hero.portraits,
    hero.portraitSrc || "/hero/hero-portrait.webp",
    hero.portraitAlt,
  );
  const many = portraits.length > 1;
  const reducedMotion = usePrefersReducedMotion();
  const [index, setIndex] = useState(0);
  const [lockedHeight, setLockedHeight] = useState(0);
  const [tabHidden, setTabHidden] = useState(false);
  const mediaRef = useRef(null);
  const first = portraits[0] || {
    src: safeImageSrc(hero.portraitSrc, "/hero/hero-portrait.webp"),
    alt: hero.portraitAlt || "",
  };
  const activeIndex = reducedMotion ? 0 : Math.min(index, Math.max(portraits.length - 1, 0));
  const chips = (hero.cardChips || []).filter((chip) => String(chip?.text || "").trim());

  useEffect(() => {
    setIndex(0);
    setLockedHeight(0);
  }, [portraits.map((item) => item.src).join("|")]);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    onVisibility();
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  useEffect(() => {
    if (!many || reducedMotion || tabHidden) return undefined;
    const timer = window.setInterval(() => {
      setIndex((value) => (value + 1) % portraits.length);
    }, SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [many, reducedMotion, tabHidden, portraits.length]);

  useEffect(() => {
    if (!many || reducedMotion) return undefined;
    const next = portraits[(activeIndex + 1) % portraits.length];
    if (!next?.src) return undefined;
    const image = new Image();
    image.src = next.src;
    return undefined;
  }, [many, reducedMotion, activeIndex, portraits]);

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

  const singlePhoto = (
    <img
      src={first.src}
      alt={first.alt || hero.portraitAlt || ""}
      className="preview-hero__photo"
      width="864"
      height="1152"
      decoding="async"
      fetchPriority="high"
    />
  );

  return (
    <section className={`preview-hero${reducedMotion ? " is-reduced" : ""}`} aria-label="SafeHyre recruitment overview preview">
      <div className="preview-hero__inner">
        <div className="preview-hero__frame">
          {many ? (
            <div
              className={`preview-hero__media${lockedHeight ? " is-locked" : ""}`}
              ref={mediaRef}
              style={lockedHeight ? { height: `${lockedHeight}px` } : undefined}
            >
              {portraits.map((item, itemIndex) => (
                <img
                  key={`${item.src}-${itemIndex}`}
                  src={item.src}
                  alt={itemIndex === activeIndex ? item.alt || hero.portraitAlt || "" : ""}
                  className={`preview-hero__photo${itemIndex === activeIndex ? " is-active" : ""}`}
                  width="864"
                  height="1152"
                  decoding="async"
                  fetchPriority={itemIndex === 0 ? "high" : "low"}
                  aria-hidden={itemIndex === activeIndex ? undefined : true}
                  onLoad={() => {
                    if (itemIndex !== 0 || window.innerWidth > 1023 || !mediaRef.current) return;
                    const photo = mediaRef.current.querySelector(".preview-hero__photo");
                    const height = Math.round(photo?.getBoundingClientRect().height || 0);
                    if (height > 0) setLockedHeight((current) => current || height);
                  }}
                />
              ))}
            </div>
          ) : (
            singlePhoto
          )}
          <div className="preview-hero__wash" aria-hidden="true" />

          <div className="preview-hero__panel">
            {chips.length ? (
              <ul className="preview-hero__chips">
                {chips.map((chip, chipIndex) => (
                  <li
                    key={`${chip.text}-${chipIndex}`}
                    className={`preview-hero__chip preview-hero__chip--${chip.tone === "plain" ? "plain" : "good"}`}
                  >
                    {chip.text}
                  </li>
                ))}
              </ul>
            ) : null}
            <article className="preview-card preview-card--file">
              <div className="preview-card__bar">
                <p className="preview-card__brand">
                  <BrandText value={hero.cardBrand || "SafeHyre"} />
                </p>
                <p className="preview-card__file-label">{hero.cardHeaderLabel || "Staff file"}</p>
              </div>
              <div className="preview-card__body">
                <h1 className="preview-card__title">{hero.cardFileTitle || "Jordan P. · Residential support worker"}</h1>
                <ul className="preview-card__rows">
                  {(hero.fileRows || []).map((item, rowIndex) => {
                    const tone = item.tone === "attention" || item.tone === "info" ? item.tone : "good";
                    return (
                      <li
                        key={`${item.label}-${rowIndex}`}
                        className={`preview-card__row preview-card__row--${tone}`}
                        style={{ "--row": rowIndex }}
                      >
                        <span className="preview-card__icon" aria-hidden="true">
                          {tone === "attention" ? "!" : tone === "info" ? "i" : "✓"}
                        </span>
                        <span className="preview-card__copy">
                          <strong>{item.label}</strong>
                          {item.note ? <small>{item.note}</small> : null}
                        </span>
                        <em>{item.status}</em>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </article>
          </div>

          {hero.badge ? <p className="preview-hero__badge">{hero.badge}</p> : null}
        </div>
      </div>
    </section>
  );
}
