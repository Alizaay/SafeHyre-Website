import test from "node:test";
import assert from "node:assert/strict";
import { pauseOtherVideos } from "./mediaPlayback.js";

test("pausing other videos leaves only the active player running", () => {
  const videos = [
    { paused: false, pause() { this.paused = true; } },
    { paused: false, pause() { this.paused = true; } },
  ];
  pauseOtherVideos(videos[1], {
    querySelectorAll() {
      return videos;
    },
  });
  assert.equal(videos[0].paused, true);
  assert.equal(videos[1].paused, false);
});
