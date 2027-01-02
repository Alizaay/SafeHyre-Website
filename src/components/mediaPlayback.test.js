import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { pauseOtherVideos, pauseVideo, pauseVideosExcept, galleryItemKey } from "./mediaPlayback.js";

function fakeVideo({ paused = false, readyState = 4 } = {}) {
  return {
    paused,
    readyState,
    pause() {
      this.paused = true;
    },
  };
}

test("pausing other videos leaves only the active player running", () => {
  const videos = [fakeVideo(), fakeVideo()];
  pauseOtherVideos(videos[1], {
    querySelectorAll() {
      return videos;
    },
  });
  assert.equal(videos[0].paused, true);
  assert.equal(videos[1].paused, false);
});

test("a play request is left alone until the video has current data", () => {
  const loading = fakeVideo({ paused: false, readyState: 1 });
  assert.equal(pauseVideo(loading), false);
  assert.equal(loading.paused, false);

  const ready = fakeVideo({ paused: false, readyState: 2 });
  assert.equal(pauseVideo(ready), true);
  assert.equal(ready.paused, true);
});

test("slide changes pause every video except the one now on stage", () => {
  const current = fakeVideo({ paused: true });
  const other = fakeVideo({ paused: false, readyState: 4 });
  pauseVideosExcept(current, {
    querySelectorAll() {
      return [current, other];
    },
  });
  assert.equal(current.paused, true);
  assert.equal(other.paused, true);
});

test("gallery item keys stay stable for the same media id", () => {
  const item = { type: "video", src: "/api/media/demo.mp4" };
  assert.equal(galleryItemKey(item, 1), galleryItemKey(item, 1));
  assert.notEqual(galleryItemKey(item, 1), galleryItemKey({ type: "image", src: "/shot.webp" }, 0));
});

test("the gallery no longer uses a timed auto-pause guard", () => {
  const source = readFileSync(new URL("./MediaGallery.jsx", import.meta.url), "utf8");
  assert.equal(source.includes("setTimeout"), false);
  assert.equal(source.includes("userPlay"), false);
  assert.equal(source.includes("pauseVideosUnlessUserStarted"), false);
  assert.equal(source.includes('preload="metadata"'), true);
  assert.equal(source.includes("pauseOtherVideos"), true);
});
