import test from "node:test";
import assert from "node:assert/strict";
import { isSafeMediaId, mediaIdFromRequest } from "./media-id.js";

test("reads a media id from a nested path", () => {
  assert.equal(mediaIdFromRequest("/api/media/61db16e8-dc86-4853-8cab-f56dd6be722c.png"), "61db16e8-dc86-4853-8cab-f56dd6be722c.png");
});

test("reads a media id from a query string", () => {
  assert.equal(mediaIdFromRequest("/api/media?id=photo.webp"), "photo.webp");
});

test("rejects unsafe media ids", () => {
  assert.equal(isSafeMediaId("../secret"), false);
  assert.equal(isSafeMediaId("61db16e8-dc86-4853-8cab-f56dd6be722c.png"), true);
});
