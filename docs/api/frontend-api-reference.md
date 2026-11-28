# SoldCars API — tham chiếu Frontend

Đồng bộ với `src/services/api/endpoints/index.ts` và `src/services/api/functions/**`. Khi backend thay đổi, đối chiếu Swagger (`/swagger`) và cập nhật song song `endpoints/index.ts` cùng tài liệu này.

**Payload & response chi tiết theo module:** [modules/README.md](./modules/README.md) · **Bảng status code:** [endpoint-status-map.md](./endpoint-status-map.md).

---

## Checklist đồng bộ tài liệu (PR)

Khi đổi route, DTO hoặc status code:
- [ ] Cập nhật `src/services/api/endpoints/index.ts`.
- [ ] Cập nhật file module tương ứng trong `docs/api/modules/`.
- [ ] Cập nhật [endpoint-status-map.md](./endpoint-status-map.md) và file này.

---

## 1. Quy ước chung

| Mục | Chi tiết |
|-----|----------|
| Base URL | `VITE_API_BASE_URL` (`src/config/environment.ts`), **không có prefix `/api`**. |
| JSON | **camelCase** (ngoại lệ `TokenResponse`: `access_token`, `refresh_token`, `expires_in`, `token_type`, `scope`). |
| Auth | Header `Authorization: Bearer <access_token>`. Roles: `Customer`, `Staff`, `Admin`, `SuperAdmin`. |
| Phân trang | `{ data, totalCount, page?, pageSize? }` (một số endpoint bọc trong `OperationResult.data`). |
| Wrapper | `OperationResult<T>`: `{ success, errorCode?, message?, data? }`. |

---

## 2. Auth & Staff — `/auth`, `/auth/admin`

| Method | Path | Auth | Ghi chú |
|--------|------|------|---------|
| POST | `/auth/login` | Public | `LoginRequest` → `TokenResponse` |
| POST | `/auth/register` | Public | `RegisterRequest` |
| POST | `/auth/verify-otp` | Public | `VerifyOtpRequest` |
| POST | `/auth/resend-otp` | Public | `ResendOtpRequest` |
| POST | `/auth/forgot-password` | Public | Quên mật khẩu |
| POST | `/auth/reset-password` | Public | Đặt lại mật khẩu |
| POST | `/auth/logout` | Bearer | `{ refreshToken? }` |
| POST | `/auth/refresh-token` | Public | `{ refreshToken }` → `TokenResponse` |
| GET | `/auth/login/google`, `/auth/callback/google` | Public | OAuth popup `postMessage` |
| GET | `/auth/login/facebook`, `/auth/callback/facebook` | Public | OAuth popup `postMessage` |
| POST | `/auth/admin/login` | Public | `LoginAdminRequest` → `{ fullName, token }` |
| POST | `/auth/admin/logout` | Bearer | Đăng xuất admin |
| GET | `/auth/admin/staff`, `/auth/admin/staff/{staffId}` | SuperAdmin | Danh sách / chi tiết staff |
| POST | `/auth/admin/staff/create` | SuperAdmin | `CreateStaffRequest` |
| PUT | `/auth/admin/staff/{staffId}` | SuperAdmin | `UpdateStaffRequest` |
| PUT | `/auth/admin/staff/{staffId}/password` | SuperAdmin | `UpdateStaffPasswordRequest` |
| PATCH | `/auth/admin/staff/{staffId}/status` | SuperAdmin | `StaffStatusRequest` |
| DELETE | `/auth/admin/staff/{staffId}` | SuperAdmin | Xóa staff |
| POST | `/auth/admin/superadmin/recover-password` | Public | `SuperAdminRecoverPasswordRequest` |

---

## 3. User & Files — `/user`, `/user/files`

| Method | Path | Auth | Ghi chú |
|--------|------|------|---------|
| GET | `/user/{gmailOrUserName}` | Bearer | Thông tin user (tránh `/user/detail`) |
| PATCH | `/user/profile` | Customer | multipart `UpdateUserProfilesInput` |
| PATCH | `/user/changepassword` | Customer | Query `passwordOld`, `newPassword`, `username` |
| PATCH | `/user/forgetPassword?email=` | Public | Gửi OTP |
| POST | `/user/verifyOtpForPassword` | Public | JSON |
| POST | `/user/resetPasswordWithTemp` | Public | JSON |
| POST | `/user/send-gmail-message` | Customer | `{ subject, message }` |
| PATCH | `/user/fcm-token` | Customer | `{ token }` |
| GET | `/user/admin/users` (+ `/recent/7-days`, `/recent/30-days`, `/all`) | Admin, SuperAdmin, Staff | Danh sách user quản trị |
| POST | `/user/files/upload` | Bearer | multipart `file` → `{ url }` (`422` validation, `503` storage) |

---

## 4. Xe & Khách quan tâm — `/cars`, `/car-inquiries`

| Method | Path | Auth | Ghi chú |
|--------|------|------|---------|
| GET | `/cars` | Public | `pageIndex`, `pageSize`, `search`, `carName`, `brandCode`, `bodyCode`, `priceFrom`, `priceTo`, `statusCodes`, `conditions` |
| GET | `/cars/statuses` | Public | Danh sách trạng thái xe |
| GET | `/cars/stats` | Public / Admin | Thống kê xe |
| GET | `/cars/{id}` | Public | Chi tiết xe |
| POST / PUT | `/cars`, `/cars/{id}` | Admin, SuperAdmin | multipart `CarRequest` |
| DELETE | `/cars/{id}` | Admin, SuperAdmin | Xóa xe |
| GET / POST / PATCH | `/cars/{id}/tech-spec` | Public (GET) / Admin+ | Thông số kỹ thuật |
| POST | `/cars/{id}/inquiries` | Public / Customer | Đăng ký quan tâm xe |
| GET | `/car-inquiries` | Admin, SuperAdmin, Staff | Danh sách khách quan tâm |
| PATCH | `/car-inquiries/{id}/status` | Admin, SuperAdmin, Staff | Cập nhật trạng thái quan tâm |

---

## 5. Phụ kiện, Danh mục & Dữ liệu chung — `/accessories`, `/categories`, `/common`

| Method | Path | Auth | Ghi chú |
|--------|------|------|---------|
| GET | `/accessories`, `/accessories/{id}` | Public | Paging / detail |
| POST / PUT / DELETE | `/accessories`, `/accessories/{id}` | Admin, SuperAdmin, Staff | multipart `AccessoriesRequest` |
| GET | `/categories`, `/categories/{id}` | Public | Danh mục |
| POST / PUT | `/categories`, `/categories/{id}` | Admin, SuperAdmin, Staff | JSON `CategoryRequest` |
| GET / POST / PUT | `/common/brands`, `/common/brands/{brandCode}` | Public (GET) / Admin+ | multipart `BrandRequest` |
| GET / POST / PUT | `/common/brand-accessories`, `/common/brand-accessories/{name}` | Public (GET) / Admin+ (PUT: Staff+) | multipart |
| GET | `/common/bodytypes` | Public | Không có gạch nối |
| POST / PUT | `/common/body-types`, `/common/body-types/{bodyCode}` | Admin, SuperAdmin | Có gạch nối, multipart |
| GET | `/common/locations`, `/common/locations/{id}`, `/common/location?ip=` | Public | Danh sách / chi tiết chi nhánh |
| GET | `/common/locations/nearby` | Public | Query `lat`, `lng`, `radius`, `type?` |

---

## 6. Giỏ hàng — `/cart`

| Method | Path | Auth | Ghi chú |
|--------|------|------|---------|
| GET / DELETE | `/cart` | Customer | Lấy giỏ hàng / xóa sạch giỏ |
| POST / DELETE | `/cart/cars`, `/cart/cars/{carId}` | Customer | Thêm / xóa xe |
| POST / DELETE | `/cart/accessories`, `/cart/accessories/{accessoryId}` | Customer | Thêm / xóa phụ kiện |
| PATCH | `/cart/items` | Customer | Cập nhật số lượng (`quantity = 0` → xóa) |

---

## 7. Đơn hàng & Thanh toán — `/orders/payment`

| Method | Path | Auth | Ghi chú |
|--------|------|------|---------|
| GET | `/orders/payment/orders` | Admin, SuperAdmin, Staff | `page`, `pageSize`, `status?`, `keyword?`, `fromDate?`, `toDate?` |
| GET | `/orders/payment/my-orders` | Customer | Đơn của tôi (`page`, `pageSize`) |
| GET | `/orders/payment/order/{orderNumber}` | Bearer | Chi tiết đơn |
| GET | `/orders/payment/order/{orderNumber}/payment-info` | Bearer | QR / thông tin CK SePay |
| POST | `/orders/payment/preview` | Customer | Xem trước giá & lấy `previewToken` |
| POST | `/orders/payment/order` | Customer | `CreateOrderInput` (`orderType`: `"Car"\|"Accessory"\|"Mixed"`, `previewToken`) |
| POST | `/orders/payment/order/{orderNumber}/check-payment` | Bearer | Đối soát SePay thủ công |
| POST | `/orders/payment/order/{orderNumber}/cash` | Admin, SuperAdmin, Staff | Ghi nhận tiền mặt |
| PATCH | `/orders/payment/order/{orderNumber}/status` | Admin, SuperAdmin, Staff | `{ status, notes? }` (dùng `orderNumber`) |
| POST | `/orders/payment/order/{orderNumber}/cancel` | Customer | Hủy đơn Pending chưa thanh toán |
| GET | `/orders/payment/order/{orderNumber}/invoice-pdf` | Admin, Staff, Customer (own) | Tải PDF (`application/pdf`) |
| POST | `/orders/payment/order/{orderNumber}/send-invoice` | Admin, Staff | Gửi lại email hóa đơn |
| GET | `/orders/payment/installment-plans` | Public | Query `carPrice?`, `downPayment?` |
| POST | `/orders/payment/promo/apply` | Public | `{ code, orderTotal }` |
| GET | `/orders/payment/revenue-report` | Admin, SuperAdmin | `fromDate?`, `toDate?`, `groupBy?` |
| POST | `/orders/payment/sepay-ipn` | Apikey header | Webhook server-to-server |

---

## 8. Premium Plans, Service Catalog, Finance, Broadcast

- **Premium Plans (`/premium-plans`):** xem [modules/premium.md](./modules/premium.md) (`GET /premium-plans`, `/my-subscription`, `/my-subscriptions`, `/subscribe`, `/subscribe/pending-qr`, `/subscribe/activate`, `/subscribe/cancel-pending`, `/cancel`, `/renew`, CRUD admin, `/admin/subscriptions`).
- **Service Catalog (`/services`):** xem [modules/service-catalog.md](./modules/service-catalog.md) (`GET`, `GET /{id}`, `POST`, `PUT /{id}`, `PATCH /{id}/status`, `DELETE /{id}`).
- **Finance (`/finance`):** xem [modules/finance.md](./modules/finance.md) (`GET /finance/summary`, `GET /finance/payroll-summary`).
- **Broadcast (`/admin/broadcasts`):** xem [modules/broadcast.md](./modules/broadcast.md) (CRUD + `POST /{id}/send`).

---

## 9. HR, Insurance, Workshop, Review, Chat, AI

- **HR (`/hr/*`):** xem [modules/hr.md](./modules/hr.md) — gồm `skills`, `technician-levels`, `technicians` (+ `/available`, `/me`, `/{id}/skills`, `/{id}/performance`), `payrolls` (+ `/preview`, `/recalculate`, `/{id}/pay`).
- **Insurance (`/insurance/*`):** xem [modules/insurance.md](./modules/insurance.md) — `companies`, `packages`, `policies` (+ `/expiring`, `/{id}/cancel`), `claims` (+ `/{id}/status`).
- **Workshop (`/workshop/*`):** xem [modules/workshop.md](./modules/workshop.md) — `customer-vehicles`, `appointments` (+ `/confirm`, `/cancel`, `/status`, `/check-in`, `/send-reminder`, `/schedule-timeline`), `work-orders` (+ `/status`, `/assign-technician`, `/services`, `/parts`, `/pay`, `/payment-info`, `/deliver`, `/confirm-delivery`, `/feedback`, `/maintenance-history`).
- **Reviews (`/reviews/*`):** xem [modules/review.md](./modules/review.md) — `cars/*` (+ `/my`, `PUT /{id}`), `services/*` (+ `/my`, `/work-order/{id}`, `/*/stats`), `GET /reviews/admin?status=`, `PUT /reviews/admin/{id}/moderate`.
- **Chat (`/chat/*`):** xem [modules/chat.md](./modules/chat.md) — `conversations` (+ `/staff`, `/assign`, `/respond-assign`, `/close`, `/read`), `messages` (+ `/{id}/pin`), SignalR hub.
- **AI Chatbot (`/ai/*`):** xem [modules/ai-chatbot.md](./modules/ai-chatbot.md) — `sessions` (+ `/search`, `/messages`, `/rename`), `POST /ai/chat`, `POST /ai/messages/{id}/feedback`, `GET /ai/quota`, `/ai/kb`.
