# SoldCars Webapp Monorepo

Monorepo sử dụng **Yarn 1 Workspaces** tách riêng web khách (Next.js App Router) và trang quản trị (Vite React SPA):

- `apps/web` (`@soldcars/web`): Next.js 14.2 App Router — trang khách hàng, tài khoản và xác thực khách (port `3000`).
- `apps/admin` (`@soldcars/admin`): Vite + React 18 SPA — trang quản trị dành cho Admin, SuperAdmin và Staff (port `3001`).
- `packages/shared` (`@soldcars/shared`): tầng dữ liệu dùng chung (services, API endpoints, types, TanStack Query hooks, Zustand stores, UI core, Tailwind preset).

## Development

```bash
yarn install
yarn dev:web      # http://localhost:3000
yarn dev:admin    # http://localhost:3001
```

## Build, Typecheck & Test

```bash
yarn build:web    # build Next.js app (apps/web/.next)
yarn build:admin  # build Admin SPA (apps/admin/dist)
yarn build        # build cả hai app
yarn typecheck    # kiểm tra TypeScript tất cả workspace
yarn test         # chạy Vitest unit tests
```

## Environment Variables

Xem danh sách biến môi trường mẫu tại [.env.example](./.env.example). Các file `.env`, `.env.local`, `.env.production` đặt ở thư mục root của repo và được cả hai app tự nạp:

- `VITE_API_BASE_URL`: URL backend API.
- `VITE_WEB_URL`: origin web khách (mặc định `http://localhost:3000`).
- `VITE_ADMIN_URL`: origin trang quản trị (mặc định `http://localhost:3001`).
- `VITE_GOOGLE_CLIENT_ID`, `VITE_FACEBOOK_APP_ID`: OAuth client ID.
- `VITE_FIREBASE_VAPID_KEY`: public VAPID key cho FCM trên web khách.
- Không expose secret (`VITE_SEPAY_SECRET_KEY`) vào bundle phía trình duyệt.

## Deploy

- **Admin SPA (Firebase Hosting)**: `yarn deploy:admin` (build `apps/admin/dist` và deploy lên Firebase Hosting theo `firebase.json`).
- **Web khách (Next.js)**: cấu hình deploy Next.js (Vercel / Node server với `yarn workspace @soldcars/web start`) và thiết lập đúng `VITE_API_BASE_URL`, `VITE_WEB_URL`, `VITE_ADMIN_URL` trên môi trường production (đồng bộ CORS backend cho cả hai origin web và admin).
