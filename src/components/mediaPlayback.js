export function pauseOtherVideos(active, root = typeof document === "undefined" ? null : document) {
  root?.querySelectorAll("video").forEach((video) => {
    if (video !== active) video.pause();
  });
}
