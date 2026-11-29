# Feature modules — API (payload & response)

> **Contract cho FE:** đây là tài liệu tham chiếu khi implement gọi HTTP (`Routes.ts` / `Routes.Fn.ts`, types). Đối chiếu thêm với `src/services/api/endpoints/index.ts` và Swagger `/swagger` khi backend thay đổi.

Mỗi file mô tả một **nhóm nghiệp vụ**: endpoint, **payload gửi lên** (JSON / query / multipart), và **dữ liệu trả về** thường gặp (HTTP 200/201; lỗi xem cuối file).

Tổng quan route: [../frontend-api-reference.md](../frontend-api-reference.md).  
Map endpoint + payload + response + status code: [../endpoint-status-map.md](../endpoint-status-map.md).

| Module | File |
|--------|------|
| Đăng nhập / đăng ký / token | [auth.md](./auth.md) |
| Người dùng & upload file | [user-profile.md](./user-profile.md) |
| Đơn hàng & thanh toán SePay | [orders-payment.md](./orders-payment.md) |
| Xe & Khách quan tâm | [car.md](./car.md) |
| Phụ kiện & danh mục | [accessory-category.md](./accessory-category.md) |
| Giỏ hàng | [cart.md](./cart.md) |
| Gói Premium & Subscriptions | [premium.md](./premium.md) |
| Danh mục dịch vụ xưởng | [service-catalog.md](./service-catalog.md) |
| Dữ liệu chung (brand, body type, location) | [common-catalog.md](./common-catalog.md) |
| Nhân sự (kỹ thuật viên, lương, …) | [hr.md](./hr.md) |
| Tài chính | [finance.md](./finance.md) |
| Thông báo Broadcast (Admin) | [broadcast.md](./broadcast.md) |
| Bảo hiểm | [insurance.md](./insurance.md) |
| Xưởng (xe khách, lịch hẹn, phiếu CV) | [workshop.md](./workshop.md) |
| Đánh giá xe & dịch vụ | [review.md](./review.md) |
| Chat khách hàng ↔ nhân viên | [chat.md](./chat.md) |
| AI Chatbot | [ai-chatbot.md](./ai-chatbot.md) |

**Quy ước JSON:** camelCase (trừ `TokenResponse` dùng `access_token`, `refresh_token`, …).  
**Lỗi chung:** `401 Unauthorized`, `403 Forbidden`, `404 NotFound`, `409 Conflict`; body thường là `{ "success": false, "errorCode": "...", "message": "..." }` (`OperationResult`) hoặc `{ "error": "..." }`.
