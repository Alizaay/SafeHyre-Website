const MAX_EDGE = 2000;
const MAX_BYTES = 3.5 * 1024 * 1024;
const PASSTHROUGH = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

function isHeic(file) {
  const type = String(file?.type || "").toLowerCase();
  const name = String(file?.name || "").toLowerCase();
  return type.includes("heic") || type.includes("heif") || name.endsWith(".heic") || name.endsWith(".heif");
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("unreadable"));
    };
    image.src = url;
  });
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), type, quality);
  });
}

export async function prepareImageForUpload(file) {
  if (!file) {
    throw new Error("Choose a picture to upload.");
  }

  if (isHeic(file)) {
    try {
      const image = await loadImage(file);
      return compressImage(image, file.name);
    } catch {
      throw new Error("This phone photo is HEIC, which this browser cannot convert. Export or share it as a JPEG, then upload again.");
    }
  }

  if (!PASSTHROUGH.has(file.type) && !file.type.startsWith("image/")) {
    throw new Error("Use a JPEG, PNG, WebP, or GIF picture.");
  }

  if (file.type === "image/gif" && file.size <= MAX_BYTES) {
    return file;
  }

  try {
    const image = await loadImage(file);
    if (file.size <= MAX_BYTES && image.width <= MAX_EDGE && image.height <= MAX_EDGE && PASSTHROUGH.has(file.type)) {
      return file;
    }
    return compressImage(image, file.name);
  } catch {
    if (file.size > MAX_BYTES) {
      throw new Error("This picture is too large to upload. Choose a smaller JPEG or PNG.");
    }
    return file;
  }
}

async function compressImage(image, originalName) {
  const scale = Math.min(1, MAX_EDGE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(image.width * scale));
  canvas.height = Math.max(1, Math.round(image.height * scale));
  const context = canvas.getContext("2d");
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const preferWebp = typeof canvas.toBlob === "function";
  let blob = preferWebp ? await canvasToBlob(canvas, "image/webp", 0.82) : null;
  if (!blob || blob.size > MAX_BYTES) {
    blob = await canvasToBlob(canvas, "image/jpeg", 0.82);
  }
  if (!blob) {
    throw new Error("The picture could not be prepared for upload.");
  }
  if (blob.size > MAX_BYTES) {
    blob = await canvasToBlob(canvas, "image/jpeg", 0.7);
  }
  if (!blob || blob.size > MAX_BYTES) {
    throw new Error("The picture is still too large after resizing. Choose a smaller photo.");
  }

  const extension = blob.type === "image/webp" ? "webp" : "jpg";
  const base = String(originalName || "picture").replace(/\.[^.]+$/, "");
  return new File([blob], `${base}.${extension}`, { type: blob.type });
}
