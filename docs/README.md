# SoldCars Frontend — Tài liệu (`docs/`)

## Cửa vào tài liệu

1. **[../CLAUDE.md](../CLAUDE.md)** — kiến trúc thực tế của frontend (`webapp/`), API pattern (`endpoints` → `Routes.ts` / `Routes.Fn.ts` → `query/`), Zustand stores, Axios interceptors.
2. **[../FRONTEND_CLAUDE.md](../FRONTEND_CLAUDE.md)** — domain spec theo từng module (UI, business rules, props).
3. **[FRONTEND_BACKLOG.md](./FRONTEND_BACKLOG.md)** — hiện trạng và danh sách backlog frontend cần đồng bộ với backend.
4. **[api/README.md](./api/README.md)** — hợp đồng HTTP API theo module (`api/modules/*.md`), bảng tổng hợp route và status code.

---

## API Modules (`docs/api/modules/`)

| Module | File | Base Path |
|--------|------|-----------|
| Auth | [api/modules/auth.md](api/modules/auth.md) | `/auth`, `/auth/admin` |
| User & Files | [api/modules/user-profile.md](api/modules/user-profile.md) | `/user`, `/user/files` |
| Common Catalog (Brand, BodyType, Location) | [api/modules/common-catalog.md](api/modules/common-catalog.md) | `/common` |
| Car & Inquiries | [api/modules/car.md](api/modules/car.md) | `/cars`, `/car-inquiries` |
| Accessory & Category | [api/modules/accessory-category.md](api/modules/accessory-category.md) | `/accessories`, `/categories` |
| Cart | [api/modules/cart.md](api/modules/cart.md) | `/cart` |
| Order & Payment | [api/modules/orders-payment.md](api/modules/orders-payment.md) | `/orders/payment` |
| Premium Plans | [api/modules/premium.md](api/modules/premium.md) | `/premium-plans` |
| Service Catalog | [api/modules/service-catalog.md](api/modules/service-catalog.md) | `/services` |
| Finance | [api/modules/finance.md](api/modules/finance.md) | `/finance` |
| Broadcast | [api/modules/broadcast.md](api/modules/broadcast.md) | `/admin/broadcasts` |
| HR | [api/modules/hr.md](api/modules/hr.md) | `/hr` |
| Insurance | [api/modules/insurance.md](api/modules/insurance.md) | `/insurance` |
| Workshop | [api/modules/workshop.md](api/modules/workshop.md) | `/workshop` |
| Review | [api/modules/review.md](api/modules/review.md) | `/reviews` |
| Chat | [api/modules/chat.md](api/modules/chat.md) | `/chat` |
| AI Chatbot | [api/modules/ai-chatbot.md](api/modules/ai-chatbot.md) | `/ai` |

> Nguồn sự thật đường dẫn HTTP đang gọi trên FE: `src/services/api/endpoints/index.ts`.
