export function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export function mergeContent(base, overlay) {
  if (overlay == null) return clone(base);
  if (Array.isArray(base)) {
    return Array.isArray(overlay) ? clone(overlay) : clone(base);
  }
  if (base && typeof base === "object") {
    const source = overlay && typeof overlay === "object" && !Array.isArray(overlay) ? overlay : {};
    const out = {};
    const keys = new Set([...Object.keys(base), ...Object.keys(source)]);
    for (const key of keys) {
      if (!(key in source)) out[key] = clone(base[key]);
      else if (!(key in base)) out[key] = clone(source[key]);
      else out[key] = mergeContent(base[key], source[key]);
    }
    return out;
  }
  return overlay === undefined ? base : overlay;
}
