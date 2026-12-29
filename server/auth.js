import crypto from "node:crypto";

const COOKIE = "safehyre_admin";
const MAX_AGE_SEC = 60 * 60 * 12;

function env(name) {
  return (process.env[name] || "").trim();
}

export function authConfigured() {
  return Boolean(
    env("ADMIN_USERNAME") &&
      env("ADMIN_PASSWORD") &&
      env("ADMIN_SESSION_SECRET") &&
      env("ADMIN_SESSION_SECRET").length >= 16,
  );
}

function secret() {
  return env("ADMIN_SESSION_SECRET");
}

function safeEqual(a, b) {
  const left = crypto.createHash("sha256").update(String(a)).digest();
  const right = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(left, right);
}

export function credentialsMatch(username, password) {
  if (!authConfigured()) return false;
  const userOk = safeEqual(username || "", env("ADMIN_USERNAME"));
  const passOk = safeEqual(password || "", env("ADMIN_PASSWORD"));
  return userOk && passOk;
}

function sign(payload) {
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const sig = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  return `${body}.${sig}`;
}

function verify(token) {
  if (!token || !authConfigured()) return null;
  const [body, sig] = String(token).split(".");
  if (!body || !sig) return null;
  const expected = crypto.createHmac("sha256", secret()).update(body).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (!payload?.u || !payload?.exp || payload.exp < Date.now()) return null;
    if (!safeEqual(payload.u, env("ADMIN_USERNAME"))) return null;
    return payload;
  } catch {
    return null;
  }
}

export function parseCookies(header) {
  const out = {};
  String(header || "")
    .split(";")
    .forEach((part) => {
      const idx = part.indexOf("=");
      if (idx === -1) return;
      const key = part.slice(0, idx).trim();
      const value = part.slice(idx + 1).trim();
      if (!key) return;
      try {
        out[key] = decodeURIComponent(value);
      } catch {
        out[key] = value;
      }
    });
  return out;
}

export function readSession(req) {
  const cookies = parseCookies(req.headers?.cookie);
  return verify(cookies[COOKIE]);
}

function cookieFlags(req) {
  const proto = String(req.headers?.["x-forwarded-proto"] || "").split(",")[0].trim();
  const secure = proto === "https" || process.env.VERCEL === "1";
  return `Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE_SEC}${secure ? "; Secure" : ""}`;
}

export function sessionCookie(req, username) {
  const token = sign({ u: username, exp: Date.now() + MAX_AGE_SEC * 1000 });
  return `${COOKIE}=${encodeURIComponent(token)}; ${cookieFlags(req)}`;
}

export function clearSessionCookie(req) {
  const proto = String(req.headers?.["x-forwarded-proto"] || "").split(",")[0].trim();
  const secure = proto === "https" || process.env.VERCEL === "1";
  return `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secure ? "; Secure" : ""}`;
}
