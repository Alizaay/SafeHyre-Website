import crypto from "node:crypto";
import {
  authConfigured,
  clearSessionCookie,
  credentialsMatch,
  readSession,
  sessionCookie,
} from "./auth.js";
import {
  clearLoginFailures,
  loginAllowed,
  recordLoginFailure,
  sameOrigin,
} from "./rateLimit.js";
import { detectImageType, sanitizeContent } from "./sanitize.js";
import {
  readSavedContent,
  readUpload,
  saveUpload,
  storageMode,
  writeSavedContent,
} from "./storage.js";

const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
const MAX_JSON_BYTES = 1_500_000;

function send(res, status, body, headers = {}) {
  const payload = typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body);
  res.statusCode = status;
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (!res.getHeader("Content-Type")) {
    res.setHeader(
      "Content-Type",
      Buffer.isBuffer(body) ? "application/octet-stream" : "application/json; charset=utf-8",
    );
  }
  for (const [key, value] of Object.entries(headers)) res.setHeader(key, value);
  res.end(payload);
}

function json(res, status, body, headers) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  send(res, status, body, headers);
}

async function readRaw(req, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) {
      const error = new Error("Request is too large.");
      error.status = 413;
      throw error;
    }
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

function parseMultipart(buffer, contentType) {
  const match = /boundary=(?:"([^"]+)"|([^;]+))/i.exec(contentType || "");
  if (!match) return null;
  const boundary = `--${match[1] || match[2]}`;
  const parts = buffer.toString("binary").split(boundary);
  for (const part of parts) {
    if (!part.includes("Content-Disposition")) continue;
    const headerEnd = part.indexOf("\r\n\r\n");
    if (headerEnd === -1) continue;
    const headers = part.slice(0, headerEnd);
    if (!/name="file"/i.test(headers) && !/filename=/i.test(headers)) continue;
    let body = part.slice(headerEnd + 4);
    if (body.endsWith("\r\n")) body = body.slice(0, -2);
    if (body.endsWith("--")) body = body.slice(0, -2);
    if (body.endsWith("\r\n")) body = body.slice(0, -2);
    return Buffer.from(body, "binary");
  }
  return null;
}

function pathnameOf(req) {
  const raw = req.url || "/";
  const url = new URL(raw, "http://localhost");
  return url.pathname.replace(/\/+$/, "") || "/";
}

function requireAuth(req, res) {
  const session = readSession(req);
  if (!session) {
    json(res, 401, { error: "Sign in required." });
    return null;
  }
  return session;
}

export async function handleApi(req, res) {
  try {
    const method = (req.method || "GET").toUpperCase();
    const pathname = pathnameOf(req);

    if (method === "OPTIONS") {
      res.statusCode = 204;
      res.end();
      return;
    }

    if (pathname === "/api/health" && method === "GET") {
      json(res, 200, {
        ok: true,
        storage: storageMode(),
        authConfigured: authConfigured(),
      });
      return;
    }

    if (pathname === "/api/content" && method === "GET") {
      const saved = await readSavedContent();
      json(res, 200, { content: saved, storage: storageMode() });
      return;
    }

    if (pathname === "/api/session" && method === "GET") {
      const session = readSession(req);
      json(res, 200, {
        signedIn: Boolean(session),
        authConfigured: authConfigured(),
        storage: storageMode(),
      });
      return;
    }

    if (pathname === "/api/login" && method === "POST") {
      if (!sameOrigin(req)) {
        json(res, 403, { error: "Sign-in must come from this website." });
        return;
      }
      if (!authConfigured()) {
        json(res, 503, {
          error: "Admin sign-in is not configured. Set ADMIN_USERNAME, ADMIN_PASSWORD, and ADMIN_SESSION_SECRET.",
        });
        return;
      }
      const allowed = await loginAllowed(req);
      if (!allowed.ok) {
        json(
          res,
          429,
          { error: "Too many sign-in attempts. Try again later." },
          { "Retry-After": String(allowed.retryAfter || 60) },
        );
        return;
      }
      const raw = await readRaw(req, 20_000);
      let body = {};
      try {
        body = JSON.parse(raw.toString("utf8") || "{}");
      } catch {
        json(res, 400, { error: "Enter a username and password." });
        return;
      }
      const username = String(body.username || "");
      const password = String(body.password || "");
      if (!credentialsMatch(username, password)) {
        const guard = await recordLoginFailure(req);
        await new Promise((resolve) => setTimeout(resolve, 400));
        json(res, 401, { error: "Those sign-in details were not recognised." }, { "Set-Cookie": guard });
        return;
      }
      const clearGuard = await clearLoginFailures(req);
      res.setHeader("Set-Cookie", [sessionCookie(req, username), clearGuard]);
      json(res, 200, { ok: true });
      return;
    }

    if (pathname === "/api/logout" && method === "POST") {
      if (!sameOrigin(req)) {
        json(res, 403, { error: "Sign-out must come from this website." });
        return;
      }
      json(res, 200, { ok: true }, { "Set-Cookie": clearSessionCookie(req) });
      return;
    }

    if (pathname === "/api/content" && method === "PUT") {
      if (!sameOrigin(req)) {
        json(res, 403, { error: "Changes must come from this website." });
        return;
      }
      if (!requireAuth(req, res)) return;
      if (storageMode() === "unconfigured") {
        json(res, 503, { error: "Content storage is not configured on this deployment." });
        return;
      }
      const raw = await readRaw(req, MAX_JSON_BYTES);
      let body;
      try {
        body = JSON.parse(raw.toString("utf8") || "{}");
      } catch {
        json(res, 400, { error: "The saved content could not be read." });
        return;
      }
      const content = sanitizeContent(body.content ?? body);
      if (!content || typeof content !== "object") {
        json(res, 400, { error: "The saved content was empty." });
        return;
      }
      await writeSavedContent(content);
      json(res, 200, { ok: true, savedAt: new Date().toISOString() });
      return;
    }

    if (pathname === "/api/upload" && method === "POST") {
      if (!sameOrigin(req)) {
        json(res, 403, { error: "Uploads must come from this website." });
        return;
      }
      if (!requireAuth(req, res)) return;
      if (storageMode() === "unconfigured") {
        json(res, 503, { error: "Image storage is not configured on this deployment." });
        return;
      }
      const raw = await readRaw(req, MAX_UPLOAD_BYTES + 50_000);
      const file = parseMultipart(raw, req.headers["content-type"]);
      if (!file || !file.length) {
        json(res, 400, { error: "Choose an image file to upload." });
        return;
      }
      if (file.length > MAX_UPLOAD_BYTES) {
        json(res, 413, { error: "Images must be 4 MB or smaller." });
        return;
      }
      const kind = detectImageType(file);
      if (!kind) {
        json(res, 400, { error: "Use a JPEG, PNG, WebP, or GIF image." });
        return;
      }
      const id = `${crypto.randomUUID()}.${kind.ext}`;
      const src = await saveUpload(id, file, kind.mime);
      json(res, 200, { src, alt: "" });
      return;
    }

    if ((pathname === "/api/media" || pathname.startsWith("/api/media/")) && method === "GET") {
      const { mediaIdFromRequest } = await import("./media-id.js");
      const id = mediaIdFromRequest(req.url || pathname);
      const file = await readUpload(id);
      if (!file) {
        json(res, 404, { error: "Image not found." });
        return;
      }
      res.setHeader("Content-Type", file.contentType || "application/octet-stream");
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.statusCode = 200;
      res.end(file.buffer);
      return;
    }

    if (pathname === "/api/register" || pathname === "/api/signup") {
      json(res, 404, { error: "Not found." });
      return;
    }

    json(res, 404, { error: "Not found." });
  } catch (error) {
    const status = error.status || 500;
    json(res, status, { error: status === 500 ? "The request could not be completed." : error.message });
  }
}
