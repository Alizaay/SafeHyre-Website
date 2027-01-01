import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { fileURLToPath } from "node:url";
import { parseByteRange } from "./range.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DATA_DIR = path.join(ROOT, ".data");
const UPLOAD_DIR = path.join(DATA_DIR, "uploads");
const CONTENT_FILE = path.join(DATA_DIR, "content.json");
const ATTEMPTS_FILE = path.join(DATA_DIR, "login-attempts.json");
const CONTENT_BLOB = "safehyre/content.json";
const ATTEMPTS_BLOB = "safehyre/login-attempts.json";

let blobAccess = null;

export function usingBlob() {
  return Boolean(
    (process.env.BLOB_READ_WRITE_TOKEN || "").trim() ||
      ((process.env.VERCEL_OIDC_TOKEN || "").trim() && (process.env.BLOB_STORE_ID || "").trim()),
  );
}

export function storageMode() {
  if (usingBlob()) return "blob";
  if (process.env.VERCEL === "1") return "unconfigured";
  return "local";
}

async function blobSdk() {
  return import("@vercel/blob");
}

async function detectAccess() {
  if (blobAccess) return blobAccess;
  const { put } = await blobSdk();
  try {
    await put("safehyre/.access-check", "ok", {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "text/plain",
    });
    blobAccess = "private";
  } catch {
    blobAccess = "public";
  }
  return blobAccess;
}

async function blobPut(pathname, body, contentType) {
  const { put } = await blobSdk();
  const access = await detectAccess();
  try {
    return await put(pathname, body, {
      access,
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType,
    });
  } catch (error) {
    const fallback = access === "private" ? "public" : "private";
    const result = await put(pathname, body, {
      access: fallback,
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType,
    });
    blobAccess = fallback;
    return result;
  }
}

async function streamToBuffer(stream) {
  const chunks = [];
  for await (const chunk of stream) chunks.push(Buffer.from(chunk));
  return Buffer.concat(chunks);
}

async function blobHead(pathname) {
  const { head } = await blobSdk();
  const access = blobAccess || "private";
  const order = access === "public" ? ["public", "private"] : ["private", "public"];
  for (const mode of order) {
    try {
      const meta = await head(pathname, { access: mode });
      if (meta) {
        blobAccess = mode;
        return { ...meta, access: mode };
      }
    } catch {
      // Try the other access mode.
    }
  }
  return null;
}

async function blobOpen(pathname, rangeHeader) {
  const { get } = await blobSdk();
  const meta = await blobHead(pathname);
  if (!meta) return null;
  const size = Number(meta.size) || 0;
  const range = parseByteRange(rangeHeader, size);
  if (rangeHeader && !range) {
    return { unsatisfiable: true, size, contentType: meta.contentType || "application/octet-stream" };
  }

  const headers = {};
  if (rangeHeader) headers.Range = rangeHeader;
  const order = meta.access === "public" ? ["public", "private"] : ["private", "public"];
  for (const mode of order) {
    try {
      const result = await get(pathname, { access: mode, useCache: false, headers });
      if (result?.stream) {
        blobAccess = mode;
        const contentRange = result.headers?.get?.("content-range") || "";
        const partial = Boolean(rangeHeader && contentRange);
        return {
          stream: result.stream,
          contentType: result.blob?.contentType || meta.contentType || "application/octet-stream",
          size: partial ? size : Number(result.blob?.size) || size,
          start: partial && range ? range.start : 0,
          end: partial && range ? range.end : Math.max(0, (Number(result.blob?.size) || size) - 1),
          partial,
          contentRange: partial ? contentRange : "",
        };
      }
    } catch {
      // Try the other access mode.
    }
  }
  return null;
}

async function blobRead(pathname) {
  const { get, head } = await blobSdk();
  const access = blobAccess || "private";
  const order = access === "public" ? ["public", "private"] : ["private", "public"];
  for (const mode of order) {
    try {
      const result = await get(pathname, { access: mode, useCache: false });
      if (result?.statusCode === 200 && result.stream) {
        blobAccess = mode;
        return {
          buffer: await streamToBuffer(result.stream),
          contentType: result.blob?.contentType || "application/octet-stream",
        };
      }
    } catch {
      // Try the other access mode, then fall through.
    }
  }

  // Some private-store reads succeed by URL after a head lookup.
  for (const mode of order) {
    try {
      const meta = await head(pathname, { access: mode });
      if (!meta?.url) continue;
      const result = await get(meta.url, { access: mode, useCache: false });
      if (result?.statusCode === 200 && result.stream) {
        blobAccess = mode;
        return {
          buffer: await streamToBuffer(result.stream),
          contentType: result.blob?.contentType || meta.contentType || "application/octet-stream",
        };
      }
    } catch {
      // Keep looking.
    }
  }
  return null;
}

async function ensureLocalDirs() {
  await fsp.mkdir(UPLOAD_DIR, { recursive: true });
}

export async function readSavedContent() {
  const mode = storageMode();
  if (mode === "unconfigured") return null;
  try {
    if (mode === "blob") {
      const file = await blobRead(CONTENT_BLOB);
      if (!file) return null;
      return JSON.parse(file.buffer.toString("utf8"));
    }
    const raw = await fsp.readFile(CONTENT_FILE, "utf8");
    return JSON.parse(raw);
  } catch (error) {
    if (error && (error.code === "ENOENT" || error.name === "BlobNotFoundError")) return null;
    return null;
  }
}

export async function writeSavedContent(content) {
  const mode = storageMode();
  if (mode === "unconfigured") {
    const error = new Error("Content storage is not configured.");
    error.status = 503;
    throw error;
  }
  const body = JSON.stringify(content, null, 2);
  if (mode === "blob") {
    await blobPut(CONTENT_BLOB, body, "application/json");
    return;
  }
  await ensureLocalDirs();
  await fsp.writeFile(CONTENT_FILE, body, "utf8");
}

export async function saveUpload(id, buffer, mime) {
  const mode = storageMode();
  if (mode === "unconfigured") {
    const error = new Error("Image storage is not configured.");
    error.status = 503;
    throw error;
  }
  if (mode === "blob") {
    await blobPut(`safehyre/media/${id}`, buffer, mime);
    return `/api/media/${id}`;
  }
  await ensureLocalDirs();
  await fsp.writeFile(path.join(UPLOAD_DIR, id), buffer);
  await fsp.writeFile(path.join(UPLOAD_DIR, `${id}.type`), mime, "utf8");
  return `/api/media/${id}`;
}

export async function readLoginAttempts() {
  const mode = storageMode();
  if (mode === "unconfigured") return {};
  try {
    if (mode === "blob") {
      const file = await blobRead(ATTEMPTS_BLOB);
      if (!file) return {};
      return JSON.parse(file.buffer.toString("utf8"));
    }
    const raw = await fsp.readFile(ATTEMPTS_FILE, "utf8");
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export async function writeLoginAttempts(attempts) {
  const mode = storageMode();
  if (mode === "unconfigured") return;
  const body = JSON.stringify(attempts);
  if (mode === "blob") {
    await blobPut(ATTEMPTS_BLOB, body, "application/json");
    return;
  }
  await ensureLocalDirs();
  await fsp.writeFile(ATTEMPTS_FILE, body, "utf8");
}

export async function readUpload(id) {
  if (!/^[a-zA-Z0-9._-]+$/.test(id)) return null;
  const mode = storageMode();
  if (mode === "unconfigured") return null;
  try {
    if (mode === "blob") {
      return blobRead(`safehyre/media/${id}`);
    }
    const buffer = await fsp.readFile(path.join(UPLOAD_DIR, id));
    let contentType = "application/octet-stream";
    try {
      contentType = (await fsp.readFile(path.join(UPLOAD_DIR, `${id}.type`), "utf8")).trim();
    } catch {
      // Keep the default type if the sidecar is missing.
    }
    return { buffer, contentType };
  } catch {
    return null;
  }
}

async function localType(id) {
  try {
    return (await fsp.readFile(path.join(UPLOAD_DIR, `${id}.type`), "utf8")).trim();
  } catch {
    return "application/octet-stream";
  }
}

export async function openUpload(id, rangeHeader = "") {
  if (!/^[a-zA-Z0-9._-]+$/.test(id)) return null;
  const mode = storageMode();
  if (mode === "unconfigured") return null;
  try {
    if (mode === "blob") {
      return blobOpen(`safehyre/media/${id}`, rangeHeader);
    }
    const filePath = path.join(UPLOAD_DIR, id);
    const stat = await fsp.stat(filePath);
    const size = stat.size;
    const range = parseByteRange(rangeHeader, size);
    if (rangeHeader && !range) {
      return { unsatisfiable: true, size, contentType: await localType(id) };
    }
    const start = range.start;
    const end = range.end;
    return {
      stream: fs.createReadStream(filePath, { start, end }),
      contentType: await localType(id),
      size,
      start,
      end,
      partial: Boolean(rangeHeader),
      contentRange: rangeHeader ? `bytes ${start}-${end}/${size}` : "",
    };
  } catch {
    return null;
  }
}

export function nodeStream(stream) {
  if (!stream) return null;
  if (typeof stream.pipe === "function") return stream;
  return Readable.fromWeb(stream);
}
