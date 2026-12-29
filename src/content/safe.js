const BLOCKED = /^(javascript|data|vbscript|file):/i;

export function safeHref(value, fallback = "") {
  const href = String(value || "").trim();
  if (!href || BLOCKED.test(href) || href.startsWith("//")) return fallback;
  if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(href)) return href;
  return fallback;
}

export function safeImageSrc(value, fallback = "") {
  const src = String(value || "").trim();
  if (!src || BLOCKED.test(src) || src.startsWith("//")) return fallback;
  if (/^(https?:\/\/|\/)/i.test(src)) return src;
  return fallback;
}

export function resolveHref(value, routes) {
  if (!value) return "";
  if (routes && routes[value]) return routes[value];
  return safeHref(value);
}
