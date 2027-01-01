import { CheckCircle2 } from "lucide-react";
import MediaGallery from "../components/MediaGallery.jsx";
import { galleryFromImages } from "./media.js";

export default function OptionalExtras({ image, images, points }) {
  const gallery = galleryFromImages(images, image?.src, image?.alt);
  const items = (points || []).filter((item) => item && (item.title || item.text));
  if (!gallery.length && items.length === 0) return null;

  return (
    <section className="site-section optional-extras">
      <div className="site-wrap">
        {gallery.length === 1 ? (
          <img
            src={gallery[0].src}
            alt={gallery[0].alt || ""}
            className="optional-extras__image"
            loading="lazy"
            decoding="async"
          />
        ) : null}
        {gallery.length > 1 ? <MediaGallery items={gallery} variant="article" label="Optional pictures" /> : null}
        {items.length ? (
          <ul className="optional-extras__points">
            {items.map((item, index) => (
              <li key={`${item.title || "point"}-${index}`} className="feature-tile p-5">
                <CheckCircle2 size={16} className="text-[#0AA5A0] shrink-0 mt-0.5" />
                <div>
                  {item.title ? <h3 className="font-display font-bold text-[#0B1F35]">{item.title}</h3> : null}
                  {item.text ? <p className="text-sm text-[#34465D] mt-1 leading-relaxed">{item.text}</p> : null}
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}
