import test from "node:test";
import assert from "node:assert/strict";
import { detectVideoType, isAllowedVideoPath, mediaIdFromBlobPath } from "./video.js";

test("detects mp4, webm, and mov uploads", () => {
  const mp4 = Buffer.alloc(16);
  mp4.write("ftyp", 4);
  mp4.write("isom", 8);
  assert.equal(detectVideoType(mp4, "demo.mp4", "video/mp4").ext, "mp4");

  const webm = Buffer.from([0x1a, 0x45, 0xdf, 0xa3, 0, 0, 0, 0, 0, 0, 0, 0]);
  assert.equal(detectVideoType(webm, "demo.webm", "video/webm").ext, "webm");

  const mov = Buffer.alloc(16);
  mov.write("ftyp", 4);
  mov.write("qt  ", 8);
  assert.equal(detectVideoType(mov, "demo.mov", "video/quicktime").ext, "mov");
});

test("accepts only website media video pathnames", () => {
  assert.equal(isAllowedVideoPath("safehyre/media/abc-123.mp4"), true);
  assert.equal(isAllowedVideoPath("other/abc.mp4"), false);
  assert.equal(mediaIdFromBlobPath("safehyre/media/abc-123.webm"), "abc-123.webm");
});
