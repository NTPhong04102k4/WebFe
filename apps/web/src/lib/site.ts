/** Thông tin công khai của website, dùng cho footer, trang pháp lý và sitemap. */
export const SITE = {
  name: "SoldCars",
  url: (process.env.VITE_WEB_URL || "https://lazyaio.com").replace(/\/+$/, ""),
  owner: "Nguyễn Thế Phong",
  email: "phongitcyber@gmail.com",
  legalUpdatedAt: "29/11/2026",
} as const;
