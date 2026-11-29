import path from "node:path";
import { fileURLToPath } from "node:url";
import nextEnv from "@next/env";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "../..");

const { loadEnvConfig } = nextEnv;
loadEnvConfig(rootDir, process.env.NODE_ENV !== "production");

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
];

/** @type {Record<string, string>} */
const exposedEnv = {};
for (const key of EXPOSED_ENV_KEYS) {
  const value = process.env[key];
  if (value !== undefined && value !== "") {
    exposedEnv[key] = value;
  }
}

const adminUrl = (process.env.VITE_ADMIN_URL || "http://localhost:3001").replace(
  /\/+$/,
  ""
);

/** @type {import('next').NextConfig} */
const nextConfig = {
  logging: {
    fetches: {
      fullUrl: true,
    },
  },
  reactStrictMode: true,
  transpilePackages: ["@soldcars/shared"],
  env: exposedEnv,
  experimental: {
    optimizePackageImports: ['lucide-react', '@ntphong04102k4/core-sdk'],
  },

  webpack: (config, { dev }) => {
    if (dev) {
      config.devtool = 'eval-source-map';
    }
    config.resolve.alias = {
      ...(config.resolve.alias || {}),
      "@soldcars/shared": path.resolve(__dirname, "../../packages/shared/src"),
    };
    return config;
  },
  async redirects() {
    return [
      { source: "/reviews", destination: "/cars", permanent: false },
      { source: "/account", destination: "/account/garage", permanent: false },
      { source: "/account/orders", destination: "/orders", permanent: false },
      {
        source: "/account/appointments",
        destination: "/appointments",
        permanent: false,
      },
      {
        source: "/admin",
        destination: `${adminUrl}/admin/dashboard`,
        permanent: false,
      },
      {
        source: "/admin/:path*",
        destination: `${adminUrl}/admin/:path*`,
        permanent: false,
      },
      {
        source: "/auth/admin/login",
        destination: `${adminUrl}/auth/admin/login`,
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
