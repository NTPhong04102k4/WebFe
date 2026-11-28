# API — hướng dẫn cho Frontend

- **Swagger UI (dev):** `/swagger` — thử endpoint và xem schema.
- **Tài liệu tổng hợp:** [frontend-api-reference.md](./frontend-api-reference.md) — route, phương thức, auth, JSON/multipart, và mapping DTO (Input / ViewModel).
- **Map đầy đủ endpoint + payload + response + status code:** [endpoint-status-map.md](./endpoint-status-map.md)
- **Theo từng feature (payload + response chi tiết):** [modules/README.md](./modules/README.md)

**Base URL:** dùng biến môi trường `VITE_API_BASE_URL` (đọc tại `src/config/environment.ts`). Không có prefix `api/` toàn cục; path đúng như trong `src/services/api/endpoints/index.ts` và bảng tài liệu.
