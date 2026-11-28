# Module: Đơn hàng & thanh toán (`/orders/payment`)

Nguồn FE: `src/services/api/functions/orders/order.api.ts`.

---

## Bảng tổng hợp Endpoints

| Method | Path | Auth | Mô tả |
|--------|------|------|-------|
| GET | `/orders/payment/orders` | Admin, SuperAdmin, Staff | Danh sách đơn hàng (query: `page`, `pageSize`, `status?`, `keyword?`, `fromDate?`, `toDate?`) |
| GET | `/orders/payment/my-orders` | Customer | Danh sách đơn hàng của chính user (`page`, `pageSize`) |
| GET | `/orders/payment/order/{orderNumber}` | Bearer | Chi tiết đơn hàng (`OperationResult<OrderViewModel>`) |
| GET | `/orders/payment/order/{orderNumber}/payment-info` | Bearer | Thông tin QR / chuyển khoản SePay (`OperationResult<PaymentInfoViewModel>`) |
| POST | `/orders/payment/preview` | Customer | Xem trước giá/thuế và lấy `previewToken` (`OrderPreviewInput`) |
| POST | `/orders/payment/order` | Customer | Tạo đơn hàng (`CreateOrderInput`, hỗ trợ header `Idempotency-Key`) |
| POST | `/orders/payment/order/{orderNumber}/check-payment` | Bearer | Đối soát thanh toán online thủ công với SePay |
| POST | `/orders/payment/order/{orderNumber}/cash` | Admin, SuperAdmin, Staff | Ghi nhận thanh toán tiền mặt (`RecordCashInput`) |
| PATCH | `/orders/payment/order/{orderNumber}/status` | Admin, SuperAdmin, Staff | Cập nhật trạng thái đơn hàng (`{ status, notes? }`) — dùng `orderNumber`, **không** dùng `id` |
| POST | `/orders/payment/order/{orderNumber}/cancel` | Customer | Hủy đơn (chỉ khi `Pending` và chưa thanh toán) |
| GET | `/orders/payment/order/{orderNumber}/invoice-pdf` | Admin, Staff, Customer (own) | Tải hóa đơn PDF (`application/pdf`) |
| POST | `/orders/payment/order/{orderNumber}/send-invoice` | Admin, Staff | Gửi lại email hóa đơn |
| GET | `/orders/payment/installment-plans` | Public | Lấy các gói trả góp (query: `carPrice?`, `downPayment?`) |
| POST | `/orders/payment/promo/apply` | Public | Kiểm tra mã khuyến mãi (`{ code, orderTotal }`) |
| GET | `/orders/payment/revenue-report` | Admin, SuperAdmin | Báo cáo doanh thu (query: `fromDate?`, `toDate?`, `groupBy?: Day\|Month\|Category`) |
| POST | `/orders/payment/sepay-ipn` | AllowAnonymous (`Authorization: Apikey {key}`) | Webhook server-to-server từ SePay |

---

## Payload & Response chính

### `POST /orders/payment/preview`

**Payload (`OrderPreviewInput`):**
```json
{
  "cars": [{ "carID": 1, "discountAmount": 0 }],
  "accessories": [{ "accessoryID": 2, "quantity": 1 }]
}
```

**Response 200:** `OperationResult<OrderPreviewResult>` chứa `previewToken`, `expiresAt`, `subTotal`, `taxRate`, `taxAmount`, `discountAmount`, `totalAmount`.

---

### `POST /orders/payment/order`

**Payload (`CreateOrderInput`):**

| Field | Type | Bắt buộc | Mô tả |
|-------|------|----------|-------|
| `orderType` | `"Car" \| "Accessory" \| "Mixed"` | ✓ | PascalCase khớp backend enum |
| `paymentMethod` | string | ✓ | `BANK_TRANSFER`, `CASH`, `CARD`, `NAPAS_BANK_TRANSFER`, … |
| `isInstallment` | boolean | ✓ | Trả góp hay không |
| `installmentMonths` | number? | | Số tháng trả góp |
| `downPayment` | number? | | Tiền trả trước |
| `deliveryAddress` | string? | | Địa chỉ giao hàng |
| `notes` | string? | | Ghi chú |
| `previewToken` | string | ✓ | Token lấy từ `POST /orders/payment/preview` |
| `cars` | `{ carID, discountAmount? }[]` | ✓ | Danh sách xe |
| `accessories` | `{ accessoryID, quantity }[]` | ✓ | Danh sách phụ kiện |

**Response 201:** `OperationResult<CreateOrderResult>` (`{ order: OrderViewModel, payment: PaymentInfoViewModel | null }`).

---

### `POST /orders/payment/order/{orderNumber}/check-payment`

**Response:** `CheckPaymentApiResponse` (`{ success, errorCode?, message?, data?: { paymentStatus, orderStatus, totalPaid, remaining, orderTotal?, newTransactions?, payments? } }`).

`PaymentStatus`: `"Pending" | "PartialPaid" | "Paid" | "Failed" | "Refunded"`.

---

### `POST /orders/payment/order/{orderNumber}/cash`

**Payload (`RecordCashInput`):** `{ amount: number, receiptNumber?: string, notes?: string }`

**Response 200:** `OperationResult<RecordCashResult>` (`{ paymentStatus, totalPaid, remaining, orderTotal }`).

---

### `PATCH /orders/payment/order/{orderNumber}/status`

**Payload:** `{ status: string, notes?: string }`

**Response 200:** `OperationResult`.

---

### `POST /orders/payment/promo/apply`

**Payload:** `{ code: string, orderTotal: number }`

**Response 200:** `OperationResult<ApplyPromoResult>` (`{ code, description?, discountType: "Percent" | "Fixed", discountValue, discountAmount, finalAmount }`).

---

### `POST /orders/payment/sepay-ipn` (Server → Server)

Header: `Authorization: Apikey {IPN_key}`. Body: `SepayWebhookPayload` (`id`, `gateway`, `transactionDate`, `accountNumber`, `subAccount?`, `code?`, `content`, `transferType`, `transferAmount`, `accumulated`, `referenceCode?`, `description?`, `toBank?`).
