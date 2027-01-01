export function pauseOtherVideos(active, root = typeof document === "undefined" ? null : document) {
  root?.querySelectorAll("video").forEach((video) => {
    if (video !== active) video.pause();
  });
}

export function markUserPlayback(video) {
  if (video?.dataset) video.dataset.userPlay = "1";
}

export function pauseUnlessUserStarted(video) {
  if (!video || video.dataset?.userPlay === "1") return false;
  video.pause();
  return true;
}

export function pauseVideosUnlessUserStarted(root) {
  root?.querySelectorAll("video").forEach((video) => {
    pauseUnlessUserStarted(video);
  });
}
