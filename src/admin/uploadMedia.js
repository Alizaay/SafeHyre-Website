import { upload } from "@vercel/blob/client";
import { prepareImageForUpload } from "./prepareImage.js";

const MAX_VIDEO_BYTES = 100 * 1024 * 1024;

export async function uploadPicture(file) {
  const prepared = await prepareImageForUpload(file);
  const body = new FormData();
  body.append("file", prepared);
  const response = await fetch("/api/upload", { method: "POST", body, credentials: "same-origin" });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.error || "The picture could not be uploaded.");
  }
  return payload.src;
}

function videoExtension(file) {
  const name = String(file?.name || "").toLowerCase();
  const type = String(file?.type || "").toLowerCase();
  if (type === "video/webm" || name.endsWith(".webm")) return { ext: "webm", mime: "video/webm" };
  if (type === "video/quicktime" || name.endsWith(".mov")) return { ext: "mov", mime: "video/quicktime" };
  if (type === "video/mp4" || name.endsWith(".mp4")) return { ext: "mp4", mime: "video/mp4" };
  return null;
}

function uploadLocalVideo(file, onProgress) {
  return new Promise((resolve, reject) => {
    const body = new FormData();
    body.append("file", file);
    const request = new XMLHttpRequest();
    request.open("POST", "/api/upload-video");
    request.withCredentials = true;
    request.upload.onprogress = (event) => {
      if (!event.lengthComputable) return;
      onProgress?.(Math.round((event.loaded / event.total) * 100));
    };
    request.onload = () => {
      let payload = {};
      try {
        payload = JSON.parse(request.responseText || "{}");
      } catch {
        payload = {};
      }
      if (request.status >= 200 && request.status < 300 && payload.src) {
        resolve(payload.src);
        return;
      }
      reject(new Error(payload.error || "The video could not be uploaded."));
    };
    request.onerror = () => reject(new Error("The video could not be uploaded."));
    request.send(body);
  });
}

export async function uploadVideo(file, onProgress) {
  if (!file) throw new Error("Choose a video to upload.");
  const kind = videoExtension(file);
  if (!kind) throw new Error("Use an MP4, WebM, or MOV video.");
  if (file.size > MAX_VIDEO_BYTES) throw new Error("Videos must be 100 MB or smaller.");

  const health = await fetch("/api/health", { credentials: "same-origin" }).then((response) => response.json()).catch(() => ({}));
  if (health.storage === "blob") {
    const id = `${crypto.randomUUID()}.${kind.ext}`;
    await upload(`safehyre/media/${id}`, file, {
      access: "private",
      handleUploadUrl: "/api/blob/upload",
      contentType: kind.mime,
      multipart: file.size > 8 * 1024 * 1024,
      onUploadProgress: ({ percentage }) => onProgress?.(Math.round(percentage || 0)),
    });
    onProgress?.(100);
    return `/api/media/${id}`;
  }

  return uploadLocalVideo(file, onProgress);
}
