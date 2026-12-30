import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { handleApi } from "./server/handler.js";

function applyEnv(mode) {
  const env = loadEnv(mode, process.cwd(), "");
  for (const [key, value] of Object.entries(env)) {
    if (process.env[key] == null) process.env[key] = value;
  }
}

function apiPlugin() {
  const attach = (server) => {
    server.middlewares.use(async (req, res, next) => {
      if (!req.url || !req.url.startsWith("/api")) {
        next();
        return;
      }
      await handleApi(req, res);
    });
  };

  return {
    name: "safehyre-content-api",
    configureServer: attach,
    configurePreviewServer: attach,
  };
}

export default defineConfig(({ mode }) => {
  applyEnv(mode);
  return {
    plugins: [react(), apiPlugin()],
    server: {
      port: 3001,
      open: false,
    },
    preview: {
      port: 3001,
    },
  };
});
