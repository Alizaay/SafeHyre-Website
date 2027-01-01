const MAX_STRING = 8000;
const MAX_ARRAY = 80;
const MAX_DEPTH = 12;

const SAFE_LINK = /^(https?:\/\/|mailto:|tel:|\/|#)/i;
const SAFE_IMAGE = /^(https?:\/\/|\/)/i;
const BLOCKED_SCHEME = /^(javascript|data|vbscript|file):/i;

export function sanitizeText(value, max = MAX_STRING) {
  if (value == null) return "";
  return String(value)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .slice(0, max);
}

export function sanitizeHref(value) {
  const href = sanitizeText(value, 500).trim();
  if (!href) return "";
  if (BLOCKED_SCHEME.test(href) || href.startsWith("//")) return "";
  if (SAFE_LINK.test(href)) return href;
  if (/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(href)) {
    return `mailto:${href}`;
  }
  return "";
}

export function sanitizeImageSrc(value) {
  const src = sanitizeText(value, 800).trim();
  if (!src) return "";
  if (BLOCKED_SCHEME.test(src) || src.startsWith("//")) return "";
  if (SAFE_IMAGE.test(src)) return src;
  return "";
}

export function sanitizeSlug(value) {
  return sanitizeText(value, 80)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function looksLikeHrefKey(key) {
  return /(?:href|url|link|to)$/i.test(key) || key === "calendlyUrl";
}

function looksLikeImageKey(key) {
  return /(?:src|image|portraitSrc|poster)$/i.test(key);
}

export function sanitizeContent(input, depth = 0) {
  if (depth > MAX_DEPTH) return null;
  if (input == null) return input;
  if (typeof input === "string") return sanitizeText(input);
  if (typeof input === "number") {
    return Number.isFinite(input) ? input : 0;
  }
  if (typeof input === "boolean") return input;
  if (Array.isArray(input)) {
    return input.slice(0, MAX_ARRAY).map((item) => sanitizeContent(item, depth + 1));
  }
  if (typeof input === "object") {
    const out = {};
    for (const [rawKey, value] of Object.entries(input)) {
      const key = sanitizeText(rawKey, 80);
      if (!key || key === "__proto__" || key === "constructor" || key === "prototype") {
        continue;
      }
      if (typeof value === "string") {
        if (looksLikeHrefKey(key)) out[key] = sanitizeHref(value);
        else if (looksLikeImageKey(key)) out[key] = sanitizeImageSrc(value);
        else if (key === "slug") out[key] = sanitizeSlug(value);
        else out[key] = sanitizeText(value);
      } else {
        out[key] = sanitizeContent(value, depth + 1);
      }
    }
    return out;
  }
  return null;
}

export function detectImageType(buffer) {
  if (!buffer || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: "jpg", mime: "image/jpeg" };
  }
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47
  ) {
    return { ext: "png", mime: "image/png" };
  }
  if (
    buffer[0] === 0x47 &&
    buffer[1] === 0x49 &&
    buffer[2] === 0x46 &&
    buffer[3] === 0x38
  ) {
    return { ext: "gif", mime: "image/gif" };
  }
  if (
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return { ext: "webp", mime: "image/webp" };
  }
  return null;
}
