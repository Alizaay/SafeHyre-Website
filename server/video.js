export const MAX_VIDEO_BYTES = 100 * 1024 * 1024;
export const VIDEO_TYPES = {
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
};

export function detectVideoType(buffer, filename = "", mime = "") {
  const name = String(filename || "").toLowerCase();
  const type = String(mime || "").toLowerCase();
  if (buffer && buffer.length >= 12) {
    if (buffer[0] === 0x1a && buffer[1] === 0x45 && buffer[2] === 0xdf && buffer[3] === 0xa3) {
      return { ext: "webm", mime: "video/webm" };
    }
    if (buffer.toString("ascii", 4, 8) === "ftyp") {
      const brand = buffer.toString("ascii", 8, 12).toLowerCase();
      if (brand.startsWith("qt") || name.endsWith(".mov") || type.includes("quicktime")) {
        return { ext: "mov", mime: "video/quicktime" };
      }
      return { ext: "mp4", mime: "video/mp4" };
    }
  }
  if (type === "video/webm" || name.endsWith(".webm")) return { ext: "webm", mime: "video/webm" };
  if (type === "video/quicktime" || name.endsWith(".mov")) return { ext: "mov", mime: "video/quicktime" };
  if (type === "video/mp4" || name.endsWith(".mp4")) return { ext: "mp4", mime: "video/mp4" };
  return null;
}

export function isAllowedVideoPath(pathname) {
  return /^safehyre\/media\/[a-zA-Z0-9._-]+\.(mp4|webm|mov)$/i.test(pathname || "");
}

export function mediaIdFromBlobPath(pathname) {
  const match = /^safehyre\/media\/([a-zA-Z0-9._-]+\.(?:mp4|webm|mov))$/i.exec(pathname || "");
  return match ? match[1] : "";
}
