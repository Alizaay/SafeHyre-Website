import { useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import "./media-gallery.css";

function pauseVideos(root) {
  root?.querySelectorAll("video").forEach((video) => {
    video.pause();
  });
}

function MediaView({ item, playing, lazy }) {
  if (!item) return null;
  if (item.type === "video") {
    return (
      <video
        className="media-gallery__video"
        src={item.src}
        poster={item.poster || undefined}
        controls
        playsInline
        preload={lazy ? "metadata" : "auto"}
        aria-label={item.alt || item.title || "Demo video"}
      />
    );
  }
  return (
    <img
      className="media-gallery__image"
      src={item.src}
      alt={item.alt || ""}
      loading={lazy ? "lazy" : "eager"}
      decoding="async"
    />
  );
}

export function MediaLightbox({ items, index, open, onClose, onIndex, label = "Media viewer" }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const previousFocus = useRef(null);
  const touchX = useRef(null);
  const titleId = useId();
  const item = items[index];
  const many = items.length > 1;

  useEffect(() => {
    if (!open) return undefined;
    previousFocus.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key === "ArrowLeft" && many) {
        event.preventDefault();
        onIndex((index - 1 + items.length) % items.length);
        return;
      }
      if (event.key === "ArrowRight" && many) {
        event.preventDefault();
        onIndex((index + 1) % items.length);
        return;
      }
      if (event.key !== "Tab" || !dialogRef.current) return;
      const focusable = [...dialogRef.current.querySelectorAll("button, [href], video, [tabindex]:not([tabindex='-1'])")].filter(
        (node) => !node.hasAttribute("disabled"),
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      pauseVideos(dialogRef.current);
      if (previousFocus.current && typeof previousFocus.current.focus === "function") {
        previousFocus.current.focus();
      }
    };
  }, [open, index, items.length, many, onClose, onIndex]);

  useEffect(() => {
    if (!open) return;
    pauseVideos(dialogRef.current);
  }, [index, open]);

  if (!open || !item) return null;

  const go = (dir) => onIndex((index + dir + items.length) % items.length);

  return (
    <div className="media-lightbox" role="presentation" onClick={onClose}>
      <div
        ref={dialogRef}
        className="media-lightbox__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
        onTouchStart={(event) => {
          touchX.current = event.changedTouches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          if (touchX.current == null || !many) return;
          const delta = event.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(delta) < 40) return;
          go(delta > 0 ? -1 : 1);
        }}
      >
        <div className="media-lightbox__bar">
          <p id={titleId} className="media-lightbox__count">
            {index + 1} / {items.length}
          </p>
          <button ref={closeRef} type="button" className="media-lightbox__close" onClick={onClose} aria-label="Close viewer">
            <X size={18} />
          </button>
        </div>
        <div className="media-lightbox__stage">
          {many ? (
            <button type="button" className="media-gallery__arrow media-gallery__arrow--prev" onClick={() => go(-1)} aria-label="Back">
              <ChevronLeft size={22} />
            </button>
          ) : null}
          <MediaView item={item} lazy={false} />
          {many ? (
            <button type="button" className="media-gallery__arrow media-gallery__arrow--next" onClick={() => go(1)} aria-label="Forward">
              <ChevronRight size={22} />
            </button>
          ) : null}
        </div>
        {item.title || item.alt ? <p className="media-lightbox__caption">{item.title || item.alt}</p> : null}
        <p className="sr-only">{label}</p>
      </div>
    </div>
  );
}

export default function MediaGallery({
  items = [],
  variant = "card",
  className = "",
  lazy = true,
  label = "Picture gallery",
}) {
  const usable = (items || []).filter((item) => item?.src);
  const [index, setIndex] = useState(0);
  const [open, setOpen] = useState(false);
  const stageRef = useRef(null);
  const touchX = useRef(null);
  const many = usable.length > 1;
  const current = usable[Math.min(index, Math.max(usable.length - 1, 0))];

  useEffect(() => {
    setIndex(0);
  }, [usable.map((item) => item.src).join("|")]);

  useEffect(() => {
    pauseVideos(stageRef.current);
  }, [index]);

  if (!usable.length) return null;

  const go = (dir) => setIndex((value) => (value + dir + usable.length) % usable.length);

  return (
    <div className={`media-gallery media-gallery--${variant}${className ? ` ${className}` : ""}`}>
      <div
        ref={stageRef}
        className="media-gallery__stage"
        onTouchStart={(event) => {
          touchX.current = event.changedTouches[0]?.clientX ?? null;
        }}
        onTouchEnd={(event) => {
          if (touchX.current == null || !many) return;
          const delta = event.changedTouches[0].clientX - touchX.current;
          touchX.current = null;
          if (Math.abs(delta) < 40) return;
          go(delta > 0 ? -1 : 1);
        }}
      >
        {many ? (
          <button type="button" className="media-gallery__arrow media-gallery__arrow--prev" onClick={() => go(-1)} aria-label="Back">
            <ChevronLeft size={20} />
          </button>
        ) : null}
        {current.type === "video" ? (
          <div className="media-gallery__open media-gallery__open--video">
            <MediaView item={current} lazy={lazy} />
            <button
              type="button"
              className="media-gallery__expand"
              onClick={() => setOpen(true)}
              aria-label={`Open ${current.alt || current.title || "video"} larger`}
            >
              Open larger
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="media-gallery__open"
            onClick={() => setOpen(true)}
            aria-label={`Open ${current.alt || current.title || "picture"} larger`}
          >
            <MediaView item={current} lazy={lazy} />
          </button>
        )}
        {many ? (
          <button type="button" className="media-gallery__arrow media-gallery__arrow--next" onClick={() => go(1)} aria-label="Forward">
            <ChevronRight size={20} />
          </button>
        ) : null}
        {many ? (
          <span className="media-gallery__count" aria-live="polite">
            {index + 1} / {usable.length}
          </span>
        ) : null}
      </div>
      {many ? (
        <div className="media-gallery__thumbs" role="tablist" aria-label={label}>
          {usable.map((item, itemIndex) => (
            <button
              key={`${item.src}-${itemIndex}`}
              type="button"
              role="tab"
              aria-selected={itemIndex === index}
              aria-label={item.alt || item.title || `Item ${itemIndex + 1}`}
              className={`media-gallery__thumb${itemIndex === index ? " is-active" : ""}`}
              onClick={() => setIndex(itemIndex)}
            >
              {item.type === "video" ? (
                <span className="media-gallery__thumb-video">
                  {item.poster ? <img src={item.poster} alt="" /> : <span>Video</span>}
                </span>
              ) : (
                <img src={item.src} alt="" />
              )}
            </button>
          ))}
        </div>
      ) : null}
      <MediaLightbox
        items={usable}
        index={index}
        open={open}
        label={label}
        onClose={() => setOpen(false)}
        onIndex={setIndex}
      />
    </div>
  );
}
