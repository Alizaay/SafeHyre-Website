export function mediaIdFromRequest(url) {
  const parsed = new URL(url || "/", "http://localhost");
  if (parsed.pathname === "/api/media") {
    return decodeURIComponent(parsed.searchParams.get("id") || "");
  }
  if (parsed.pathname.startsWith("/api/media/")) {
    return decodeURIComponent(parsed.pathname.slice("/api/media/".length));
  }
  return "";
}

export function isSafeMediaId(id) {
  return /^[a-zA-Z0-9._-]+$/.test(id || "");
}
