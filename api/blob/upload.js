import { handleApi } from "../../server/handler.js";

export const config = {
  api: {
    bodyParser: false,
  },
};

export default async function handler(req, res) {
  if (!(req.url || "").includes("/api/blob/upload")) {
    req.url = "/api/blob/upload";
  }
  await handleApi(req, res);
}
