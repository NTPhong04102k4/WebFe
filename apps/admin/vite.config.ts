import path from "node:path";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tsconfigPaths from "vite-tsconfig-paths";

const EXPOSED_ENV_KEYS = [
  "VITE_API_BASE_URL",
  "VITE_ADMIN_URL",
  "VITE_WEB_URL",
  "VITE_GOOGLE_CLIENT_ID",
  "VITE_FACEBOOK_APP_ID",
  "VITE_SEPAY_MERCHANT_ID",
  "VITE_SEPAY_ENVIRONMENT",
  "VITE_SEPAY_BASE_URL",
  "VITE_FIREBASE_VAPID_KEY",
] as const;

export default defineConfig(({ mode }) => {
  const rootDir = path.resolve(__dirname, "../..");
  const fileEnv = loadEnv(mode, rootDir, "VITE_");

  const envDefine: Record<string, string> = {};
  for (const key of EXPOSED_ENV_KEYS) {
    const val = process.env[key] ?? fileEnv[key];
    envDefine[`process.env.${key}`] =
      val !== undefined && val !== "" ? JSON.stringify(val) : "undefined";
  }
  envDefine["process.env.NODE_ENV"] = JSON.stringify(
    mode === "production" ? "production" : "development"
  );

  return {
    envDir: rootDir,
    plugins: [react(), tsconfigPaths()],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
        "@soldcars/shared": path.resolve(__dirname, "../../packages/shared/src"),
      },
    },
    optimizeDeps: {
      include: [
        "react",
        "react-dom",
        "react-router-dom",
        "@tanstack/react-query",
        "axios",
        "zustand",
        "react-hook-form",
        "@hookform/resolvers/zod",
        "zod",
        "dayjs",
        "jwt-decode",
        "lucide-react",
        "react-hot-toast",
      ],
    },
    define: envDefine,
    server: {
      port: 3001,
    },
    build: {
      outDir: "dist",
      target: "esnext",
      minify: "esbuild",
      rollupOptions: {
        output: {
          manualChunks: {
            "chunk-react": ["react", "react-dom", "react-router-dom"],
            "chunk-state": ["zustand", "@tanstack/react-query"],
            "chunk-ui": ["lucide-react", "react-hot-toast"],
            "chunk-form": ["react-hook-form", "@hookform/resolvers", "zod"],
            "chunk-utils": ["axios", "dayjs", "jwt-decode"],
          },
        },
      },
    },
  };
});
