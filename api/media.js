import { handleApi } from "../server/handler.js";

export default async function handler(req, res) {
  await handleApi(req, res);
}
