import crypto from "node:crypto";
import { parseCookies } from "./auth.js";
import { readLoginAttempts, storageMode, writeLoginAttempts } from "./storage.js";

const COOKIE = "safehyre_login_guard";
const MAX_FAILS = 5;
const WINDOW_MS = 15 * 60 * 1000;
const memory = new Map();

function secret() {
  return (process.env.ADMIN_SESSION_SECRET || "").trim();
}

export function clientKey(req) {
  const forwarded = String(req.headers?.["x-forwarded-for"] || "")
    .split(",")[0]
    .trim();
  const realIp = String(req.headers?.["x-real-ip"] || "").trim();
  return forwarded || realIp || req.socket?.remoteAddress || "unknown";
}

function prune(record, now) {
  if (!record || record.resetAt <= now) return { fails: 0, resetAt: now + WINDOW_MS };
  return record;
}

function signGuard(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret() || "unconfigured").update(body).digest("base64url");
  return `${body}.${sig}`;
}

function readGuard(req) {
  const token = parseCookies(req.headers?.cookie)[COOKIE];
  if (!token || !secret()) return null;
  const [body, sig] = String(token).split(".");
  if (!body || !sig) return null;
  const expected = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  } catch {
    return null;
  }
}

function guardCookie(req, payload) {
  const proto = String(req.headers?.["x-forwarded-proto"] || "").split(",")[0].trim();
  const secure = proto === "https" || process.env.VERCEL === "1";
  const maxAge = Math.max(1, Math.ceil(((payload.resetAt || Date.now()) - Date.now()) / 1000));
  return `${COOKIE}=${encodeURIComponent(signGuard(payload))}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
}

function clearGuardCookie(req) {
  const proto = String(req.headers?.["x-forwarded-proto"] || "").split(",")[0].trim();
  const secure = proto === "https" || process.env.VERCEL === "1";
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure ? "; Secure" : ""}`;
}

async function loadRecord(req, key, now) {
  const fromCookie = prune(readGuard(req), now);
  const fromMemory = prune(memory.get(key), now);
  let fromStore = { fails: 0, resetAt: now + WINDOW_MS };
  if (storageMode() !== "unconfigured") {
    try {
      const all = (await readLoginAttempts()) || {};
      fromStore = prune(all[key], now);
    } catch {
      fromStore = { fails: 0, resetAt: now + WINDOW_MS };
    }
  }
  const fails = Math.max(fromCookie.fails || 0, fromMemory.fails || 0, fromStore.fails || 0);
  const resetAt = Math.max(fromCookie.resetAt || 0, fromMemory.resetAt || 0, fromStore.resetAt || 0) || now + WINDOW_MS;
  return { fails, resetAt };
}

async function saveRecord(req, key, record) {
  memory.set(key, record);
  if (storageMode() !== "unconfigured") {
    try {
      const all = (await readLoginAttempts()) || {};
      const now = Date.now();
      for (const [entryKey, value] of Object.entries(all)) {
        if (!value || value.resetAt <= now) delete all[entryKey];
      }
      all[key] = record;
      await writeLoginAttempts(all);
    } catch {
      // Cookie and memory still apply if the attempt store cannot be written.
    }
  }
}

export async function loginAllowed(req) {
  const now = Date.now();
  const record = await loadRecord(req, clientKey(req), now);
  if (record.fails >= MAX_FAILS && record.resetAt > now) {
    return {
      ok: false,
      retryAfter: Math.ceil((record.resetAt - now) / 1000),
    };
  }
  return { ok: true };
}

export async function recordLoginFailure(req) {
  const now = Date.now();
  const key = clientKey(req);
  const current = await loadRecord(req, key, now);
  const next = {
    fails: (current.resetAt > now ? current.fails : 0) + 1,
    resetAt: current.resetAt > now ? current.resetAt : now + WINDOW_MS,
  };
  await saveRecord(req, key, next);
  return guardCookie(req, next);
}

export async function clearLoginFailures(req) {
  const key = clientKey(req);
  memory.delete(key);
  if (storageMode() !== "unconfigured") {
    try {
      const all = (await readLoginAttempts()) || {};
      delete all[key];
      await writeLoginAttempts(all);
    } catch {
      // Clearing the cookie is enough for the current browser.
    }
  }
  return clearGuardCookie(req);
}

export function sameOrigin(req) {
  const origin = String(req.headers?.origin || "").trim();
  if (!origin) return true;
  try {
    const host = String(req.headers?.["x-forwarded-host"] || req.headers?.host || "")
      .split(",")[0]
      .trim();
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}
