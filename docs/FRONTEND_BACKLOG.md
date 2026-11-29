# SoldCars Frontend — Hiện trạng & Việc cần làm

> Backend tương ứng: `D:\DA\Web\docs\BACKLOG.md`. Kiến trúc FE thực tế: `CLAUDE.md` (gốc `webapp`), **không** dùng phần "Folder Structure" của `FRONTEND_CLAUDE.md` (đã outdated).
> Con số bên dưới đếm tại thời điểm viết (17/11/2026): 182 file `.tsx` trong `src/pages`, 24 mục trong `src/query/`, **2 file test**.

---

## 1. Hiện có

| Mảng | Hiện trạng |
|---|---|
| Stack | React 18 + Vite + TS, TanStack Query v5, Axios, Zustand (`authStore` persist `soldcars-auth`), Tailwind + shadcn, RHF + Zod |
| API layer | `services/api/endpoints/index.ts` (nguồn path) → `functions/<Resource>/Routes.ts` + `Routes.Fn.ts` → `query/<resource>/` |
| Trang | `pages/customer` (Home, Cars, CarDetail, Cart, Orders, Appointments, Reviews, Premium, Chat, **AiChat**, Profile…), `pages/admin` (21 nhóm), `pages/staff`, `pages/auth`, `pages/account` |
| Interceptor | Gắn Bearer, refresh 401, `success:false` → toast + reject |
| Next.js | Có thư mục `next-app/` song song — **chưa rõ có dùng không** (xem F10) |
| Tách admin/customer | Trang đã tách; hàm API thì **chưa** (xem F6) |

---

## 2. Backlog

### P0 — hỏng chức năng hoặc sai hợp đồng với backend
| # | Việc | Chi tiết |
|---|---|---|
| F1 | **`useUploadAvatar` là mã chết và sai hợp đồng** | `src/query/user/useProfileQuery.ts:192` gửi field `image` tới `/user/files/upload`. Endpoint này giờ yêu cầu `[Authorize]` và đi qua `UploadValidator`. Xác nhận field name backend nhận (`FilesController`) rồi sửa hoặc xoá hook |
| F2 | **Xử lý mã lỗi upload mới** | Backend nay trả **422** (`UploadRejected`: sai loại/độ lớn/nội dung nguy hiểm) và **503 + `Retry-After`** (lưu trữ tạm lỗi). Interceptor cần: 422 → hiện `message` cụ thể cạnh ô upload; 503 → nút "Thử lại" tôn trọng `Retry-After` |
| F3 | **Đọc `X-Correlation-Id` khi lỗi** | Backend giờ giữ header này sau khi clear response. Hiển thị "Mã hỗ trợ: …" ở `ErrorState` để người dùng báo, bạn tra log |
| F4 | Idempotency khi tạo đơn | `POST /orders/payment/order` hỗ trợ header `Idempotency-Key` (≤128 ký tự). FE tạo UUID **một lần mỗi lần mở form thanh toán** và gửi lại y nguyên khi bấm lại/retry; chặn double-submit ở nút |

### P1 — đồng bộ với tính năng backend mới
| # | Việc | Chi tiết |
|---|---|---|
| F5 | **Hợp đồng bảo hiểm sẽ chuyển sang private** (BE B1) | Hiển thị bằng signed URL có hạn; không cache URL lâu |
| F6 | Tách hàm client/admin trong `Routes.Fn.ts` | Hiện 5/23 module dùng chung cả hai phía (catalog, chat). Tách `…AdminRouteFn` để không bundle hàm admin vào trang khách và để khớp 24 controller `…AdminController` |
| F7 | Dùng bulk/field-selection khi BE có (BE B25) | Trang danh sách đang gọi nhiều request nhỏ? Đo bằng DevTools Network trước; HTTP/2 qua Render có thể đã đủ |
| F8 | Chuẩn hoá nội dung nhập | Backend sẽ NFC-normalize + lọc ký tự vô hình (BE B13). FE: `trim()`, giới hạn độ dài khớp `MaxLength` của request, Zod schema dùng chung |
| F9 | Cập nhật `docs/api/*` theo `api-surface.approved.txt` | Danh sách route chính thức của BE nằm ở file snapshot đó; đối chiếu để không gọi route đã đổi |

### P2 — nền tảng
| # | Việc |
|---|---|
| F10 | **Quyết định `next-app/`**: đang dùng hay là thử nghiệm bỏ lại? Nếu bỏ → xoá để khỏi lệch |
| F11 | **Test**: chỉ 2 file. Ưu tiên: interceptor (401 refresh, `success:false`), `authStore`, form thanh toán (idempotency), `useChat*`. Vitest + jsdom đã cấu hình |
| F12 | `shared/hooks/` là legacy — không thêm mới; di chuyển dần sang `src/query/` |
| F13 | Bật `tsc --noEmit` (`npm run typecheck`) trong CI; hiện chưa thấy bắt buộc |
| F14 | Realtime: kiểm tra `useChatHub` dùng đúng `/hubs/chat` (alias `/chathub` là legacy, có thể bị gỡ) và xử lý reconnect + JWT hết hạn |
| F15 | Responsive đa thiết bị cho các trang admin bảng lớn (skill `responsive-tailwind` đã có sẵn) |

### P3 — AI chat & RAG (xem `D:\DA\Web\docs\ai-chatbot\rag-design.md`)
| # | Việc |
|---|---|
| F16 | `pages/customer/AiChat`: hiển thị **nguồn trích dẫn** (tên tài liệu / xe) dưới câu trả lời khi BE trả `sources[]` |
| F17 | Nút 👍/👎 mỗi câu trả lời → gửi feedback (nguyên liệu cho bộ đánh giá RAG) |
| F18 | Trạng thái "đang tra cứu…" và streaming (SSE) nếu BE bật; xử lý các `intent` đặc biệt: `rate_limited` (hiện giờ reset), `ai_unavailable` (gợi ý "gặp nhân viên") |
| F19 | Màn admin quản lý KB: danh sách câu hỏi `ask_claude_nokb` (khoảng trống tri thức), nút "tạo tài liệu từ câu này", trạng thái index (đã embed / chờ embed) |

---

## 3. Thứ tự gợi ý
`F1 → F2 + F3 → F4` (cùng một đợt "đưa FE kịp backend") → `F11` (test nền) → `F6` → phần AI (`F16–F19`) khi backend RAG có API.

## 4. Chưa kiểm chứng
- Tôi **chưa chạy** `npm run typecheck`/`vitest` ở phiên này; số đếm file lấy từ `find`.
- `F1`: cần xác nhận tên field bằng cách đọc `FilesController` lúc bạn sửa; tôi chưa chạy request thật.
- `F14`, `F7`: giả thuyết cần đo, chưa phải phát hiện.
