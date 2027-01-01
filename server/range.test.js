import test from "node:test";
import assert from "node:assert/strict";
import { contentRange, parseByteRange } from "./range.js";

test("returns the full file when no Range header is sent", () => {
  assert.deepEqual(parseByteRange("", 1000), { start: 0, end: 999, partial: false, size: 1000 });
});

test("parses an open-ended video range", () => {
  assert.deepEqual(parseByteRange("bytes=200-", 1000), { start: 200, end: 999, partial: true, size: 1000 });
});

test("parses Safari's first-bytes probe", () => {
  const range = parseByteRange("bytes=0-1", 5000);
  assert.deepEqual(range, { start: 0, end: 1, partial: true, size: 5000 });
  assert.equal(contentRange(range), "bytes 0-1/5000");
});

test("rejects an unsatisfiable range", () => {
  assert.equal(parseByteRange("bytes=5000-6000", 1000), null);
});
