import test from "node:test";
import assert from "node:assert/strict";
import { pauseOtherVideos, pauseUnlessUserStarted } from "./mediaPlayback.js";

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

test("a user-started video is not paused by the auto-resume guard", () => {
  const started = {
    paused: false,
    dataset: { userPlay: "1" },
    pause() { this.paused = true; },
  };
  const resumed = {
    paused: false,
    dataset: {},
    pause() { this.paused = true; },
  };
  assert.equal(pauseUnlessUserStarted(started), false);
  assert.equal(started.paused, false);
  assert.equal(pauseUnlessUserStarted(resumed), true);
  assert.equal(resumed.paused, true);
});
