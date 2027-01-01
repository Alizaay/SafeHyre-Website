import { useEffect, useId, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { markUserPlayback, pauseOtherVideos, pauseVideosUnlessUserStarted } from "./mediaPlayback.js";
import "./media-gallery.css";

function pauseVideos(root) {
  root?.querySelectorAll("video").forEach((video) => {
    video.pause();
  });
}

function MediaView({ item, lazy, startAt = 0, hold = false }) {
  const videoRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !startAt) return undefined;
    const apply = () => {
      if (Number.isFinite(startAt) && Math.abs(video.currentTime - startAt) > 0.05) {
        video.currentTime = startAt;
      }
    };
    if (video.readyState >= 1) apply();
    else video.addEventListener("loadedmetadata", apply, { once: true });
    return () => video.removeEventListener("loadedmetadata", apply);
  }, [item?.src, startAt, hold]);

  if (!item) return null;
  if (item.type === "video") {
    if (hold) {
      return item.poster ? (
        <img className="media-gallery__video" src={item.poster} alt="" />
      ) : (
        <div className="media-gallery__video media-gallery__video-hold" aria-hidden="true" />
      );
    }
    return (
      <video
        ref={videoRef}
        className="media-gallery__video"
        src={item.src}
        poster={item.poster || undefined}
        controls
        playsInline
        preload="auto"
        aria-label={item.alt || item.title || "Demo video"}
        onPointerDown={(event) => markUserPlayback(event.currentTarget)}
        onKeyDown={(event) => {
          if (event.key === " " || event.key === "Enter" || event.key === "k" || event.key === "K") {
            markUserPlayback(event.currentTarget);
          }
        }}
        onPlay={(event) => pauseOtherVideos(event.currentTarget)}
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

export function MediaLightbox({ items, index, open, onClose, onIndex, label = "Media viewer", startAt = 0 }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const previousFocus = useRef(null);
  const touchX = useRef(null);
  const titleId = useId();
  const item = items[index];
  const many = items.length > 1;

  const onCloseRef = useRef(onClose);
  const onIndexRef = useRef(onIndex);
  onCloseRef.current = onClose;
  onIndexRef.current = onIndex;

  useEffect(() => {
    if (!open) return undefined;
    document.querySelectorAll("video").forEach((video) => {
      if (!dialogRef.current?.contains(video)) video.pause();
    });
    previousFocus.current = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key === "ArrowLeft" && many) {
        event.preventDefault();
        onIndexRef.current((index - 1 + items.length) % items.length);
        return;
      }
      if (event.key === "ArrowRight" && many) {
        event.preventDefault();
        onIndexRef.current((index + 1) % items.length);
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
  }, [open, index, items.length, many]);

  useEffect(() => {
    if (!open) return;
    pauseVideosUnlessUserStarted(dialogRef.current);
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
          <MediaView key={`lightbox-${item.src}-${index}`} item={item} lazy={false} startAt={startAt} />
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
  const [resumeAt, setResumeAt] = useState(0);
  const [openedIndex, setOpenedIndex] = useState(0);
  const stageRef = useRef(null);
  const touchX = useRef(null);
  const many = usable.length > 1;
  const current = usable[Math.min(index, Math.max(usable.length - 1, 0))];

  useEffect(() => {
    setIndex(0);
  }, [usable.map((item) => item.src).join("|")]);

  useEffect(() => {
    pauseVideosUnlessUserStarted(stageRef.current);
  }, [index]);

  useEffect(() => {
    if (open) return undefined;
    const pauseInline = () => pauseVideosUnlessUserStarted(stageRef.current);
    pauseInline();
    const video = stageRef.current?.querySelector("video");
    const stopAutoResume = () => pauseInline();
    const noteGesture = () => markUserPlayback(video);
    video?.addEventListener("play", stopAutoResume);
    video?.addEventListener("pointerdown", noteGesture);
    video?.addEventListener("keydown", noteGesture);
    const timer = window.setTimeout(() => {
      pauseInline();
      video?.removeEventListener("play", stopAutoResume);
    }, 250);
    return () => {
      video?.removeEventListener("play", stopAutoResume);
      video?.removeEventListener("pointerdown", noteGesture);
      video?.removeEventListener("keydown", noteGesture);
      window.clearTimeout(timer);
    };
  }, [open, resumeAt, index]);

  if (!usable.length) return null;

  const go = (dir) => setIndex((value) => (value + dir + usable.length) % usable.length);

  const openViewer = () => {
    const video = stageRef.current?.querySelector("video");
    if (video) {
      setResumeAt(video.currentTime || 0);
      video.pause();
    } else {
      setResumeAt(0);
    }
    pauseVideos(stageRef.current);
    setOpenedIndex(index);
    setOpen(true);
  };

  const closeViewer = () => {
    const video = document.querySelector(".media-lightbox video");
    if (video) {
      video.pause();
      setResumeAt(video.currentTime || 0);
    }
    setOpen(false);
  };

  return (
    <div className={`media-gallery media-gallery--${variant}${className ? ` ${className}` : ""}`}>
      <div
        ref={stageRef}
        className={`media-gallery__stage${current.type === "video" ? " is-video" : ""}`}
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
            <MediaView item={current} lazy={lazy} startAt={open ? 0 : resumeAt} hold={open} />
            <button
              type="button"
              className="media-gallery__expand"
              onClick={openViewer}
              aria-label={`Open ${current.alt || current.title || "video"} larger`}
            >
              Open larger
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="media-gallery__open"
            onClick={openViewer}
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
        onClose={closeViewer}
        onIndex={setIndex}
        startAt={index === openedIndex ? resumeAt : 0}
      />
    </div>
  );
}
