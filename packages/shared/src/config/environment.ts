const MODE = process.env.NODE_ENV ?? "development";

export const ENV = {
  API_URL: process.env.VITE_API_BASE_URL,
  ADMIN_URL: process.env.VITE_ADMIN_URL ?? "http://localhost:3001",
  WEB_URL: process.env.VITE_WEB_URL ?? "http://localhost:3000",
  GOOGLE_CLIENT_ID: process.env.VITE_GOOGLE_CLIENT_ID,
  FACEBOOK_APP_ID: process.env.VITE_FACEBOOK_APP_ID,
  NODE_ENV: MODE,
  IS_DEVELOPMENT: MODE === "development",
  IS_PRODUCTION: MODE === "production",
  SEPAY_MERCHANT_ID: process.env.VITE_SEPAY_MERCHANT_ID,
  SEPAY_ENVIRONMENT: process.env.VITE_SEPAY_ENVIRONMENT ?? "sandbox",
  SEPAY_BASE_URL:
    process.env.VITE_SEPAY_BASE_URL ?? "https://pay-sandbox.sepay.vn",
  FIREBASE_VAPID_KEY: process.env.VITE_FIREBASE_VAPID_KEY,
};
