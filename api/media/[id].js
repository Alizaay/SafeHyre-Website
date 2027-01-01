import { handleApi } from "../../server/handler.js";

export default async function handler(req, res) {
  const id = req.query?.id;
  if (id && !(req.url || "").includes("/api/media/")) {
    req.url = `/api/media/${encodeURIComponent(Array.isArray(id) ? id[0] : id)}`;
  }
  await handleApi(req, res);
}
