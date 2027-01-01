function readyStateOf(video) {
  const value = Number(video?.readyState);
  return Number.isFinite(value) ? value : 4;
}

export function pauseVideo(video) {
  if (!video || typeof video.pause !== "function") return false;
  // A play() request can land before the browser has current data. Pausing then
  // cancels that request, so leave the element alone until it can actually play.
  if (!video.paused && readyStateOf(video) < 2) return false;
  video.pause();
  return true;
}

export function pauseVideos(root) {
  root?.querySelectorAll("video").forEach((video) => {
    pauseVideo(video);
  });
}

export function pauseVideosExcept(keep, root = typeof document === "undefined" ? null : document) {
  root?.querySelectorAll("video").forEach((video) => {
    if (video !== keep) pauseVideo(video);
  });
}

export function pauseOtherVideos(active, root = typeof document === "undefined" ? null : document) {
  pauseVideosExcept(active, root);
}

export function galleryItemKey(item, index = 0) {
  return `${item?.type || "media"}:${item?.src || ""}:${index}`;
}
