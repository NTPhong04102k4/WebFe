# API Endpoint Map (Payload / Response / Status Code)

Đồng bộ với `src/services/api/endpoints/index.ts` và `src/services/api/functions/**`.

## Quy ước status code

- `200 OK`: đọc dữ liệu hoặc thao tác thành công.
- `201 Created`: tạo mới thành công.
- `400 BadRequest`: payload/query không hợp lệ hoặc lỗi nghiệp vụ.
- `401 Unauthorized`: chưa đăng nhập / token hết hạn / không hợp lệ.
- `403 Forbidden`: có token nhưng không đủ role.
- `404 NotFound`: không tìm thấy dữ liệu.
- `409 Conflict`: xung đột dữ liệu (email/username trùng, trạng thái xung đột).
- `422 UnprocessableEntity`: validation lỗi (gồm `UploadRejected`).
- `503 ServiceUnavailable`: dịch vụ lưu trữ tạm lỗi (kèm `Retry-After`).

---

## 1) Auth & Staff

| Method | Path | Input / Payload | Response data | Status code |
|---|---|---|---|---|
| POST | `/auth/login` | `LoginRequest` (JSON) | `TokenResponse` (`access_token`, `refresh_token`, ...) | `200`, `401` |
| POST | `/auth/register` | `RegisterRequest` (JSON) | `OperationResult` | `200`, `400`, `409` |
| POST | `/auth/verify-otp` | `VerifyOtpRequest` (JSON) | `OperationResult` (token + user) | `201`, `400` |
| POST | `/auth/resend-otp` | `ResendOtpRequest` (JSON) | `OperationResult` | `200`, `400`, `409` |
| POST | `/auth/forgot-password` | JSON | `OperationResult` | `200`, `400`, `404` |
| POST | `/auth/reset-password` | JSON | `OperationResult` | `200`, `400` |
| POST | `/auth/logout` | `LogoutRequest?` (JSON) | `OperationResult` | `200`, `401` |
| POST | `/auth/refresh-token` | `{ refreshToken }` (JSON) | `TokenResponse` | `200`, `400`, `401` |
| GET | `/auth/login/google`, `/auth/login/facebook` | - | OAuth redirect | `302` |
| GET | `/auth/callback/google`, `/auth/callback/facebook` | query `code`, `state` | HTML `postMessage` | `200` |
| POST | `/auth/admin/login` | `LoginAdminRequest` (JSON) | `{ fullName, token }` | `200`, `401` |
| POST | `/auth/admin/logout` | - | `OperationResult` | `200`, `401` |
| GET | `/auth/admin/staff` | query `StaffListQuery` | `StaffListResult` | `200`, `401`, `403` |
| GET | `/auth/admin/staff/{staffId}` | route `staffId` | `StaffResponse` | `200`, `401`, `403`, `404` |
| POST | `/auth/admin/staff/create` | `CreateStaffRequest` (JSON) | `OperationResult<StaffResponse>` | `201`, `400`, `401`, `403`, `409`, `422` |
| PUT | `/auth/admin/staff/{staffId}` | `UpdateStaffRequest` (JSON) | `OperationResult<StaffResponse>` | `200`, `400`, `401`, `403`, `404`, `409` |
| PUT | `/auth/admin/staff/{staffId}/password` | `UpdateStaffPasswordRequest` (JSON) | `OperationResult` | `200`, `400`, `401`, `403`, `404` |
| PATCH | `/auth/admin/staff/{staffId}/status` | `StaffStatusRequest` (JSON) | `OperationResult` | `200`, `400`, `401`, `403`, `404` |
| DELETE | `/auth/admin/staff/{staffId}` | - | `OperationResult` | `200`, `401`, `403`, `404` |
| POST | `/auth/admin/superadmin/recover-password` | `SuperAdminRecoverPasswordRequest` (JSON) | `OperationResult` | `200`, `400`, `401`, `404` |

## 2) User & File upload

| Method | Path | Input / Payload | Response data | Status code |
|---|---|---|---|---|
| GET | `/user/{gmailOrUserName}` | route | `OperationResult.data` (`UserProfile`) | `200`, `401`, `403`, `404` |
| PATCH | `/user/profile` | `UpdateUserProfilesInput` (multipart) | `OperationResult.data` | `200`, `400`, `401`, `404` |
| PATCH | `/user/changepassword` | query `passwordOld`, `newPassword`, `username` | `OperationResult` | `200`, `400`, `401`, `404` |
| PATCH | `/user/forgetPassword?email=` | query | `OperationResult` | `200`, `400`, `404` |
| POST | `/user/verifyOtpForPassword` | `VerifyOtpForPasswordRequest` (JSON) | `OperationResult` | `200`, `400`, `404` |
| POST | `/user/resetPasswordWithTemp` | `ResetPasswordWithTempRequest` (JSON) | `OperationResult` | `200`, `400`, `404` |
| POST | `/user/send-gmail-message` | `{ subject, message }` (JSON) | `OperationResult` | `200`, `400`, `401` |
| PATCH | `/user/fcm-token` | `{ token }` (JSON) | `OperationResult` | `200`, `401` |
| GET | `/user/admin/users` (+ `/recent/7-days`, `/recent/30-days`, `/all`) | query `UserListQuery` | `PagedUsersResponse` | `200`, `401`, `403` |
| POST | `/user/files/upload` | multipart field `file` | `{ url }` | `200`, `400`, `401`, `422`, `503` |

## 3) Car & Car Inquiries

| Method | Path | Input / Payload | Response data | Status code |
|---|---|---|---|---|
| GET | `/cars` | query `CarPagingRequest` | `OperationResult<{ data, totalCount }>` | `200` |
| GET | `/cars/statuses` | - | `OperationResult<CarStatusResponse[]>` | `200` |
| GET | `/cars/stats` | - | `OperationResult<CarStatsResponse>` | `200` |
| GET | `/cars/{id}` | route `id` | `OperationResult<CarDetailView>` | `200`, `404` |
| POST | `/cars` | `CarRequest` (multipart) | `CarDetailResponse` | `201`, `400`, `401`, `403` |
| PUT | `/cars/{id}` | `CarRequest` (multipart) | `CarDetailResponse` | `200`, `400`, `401`, `403`, `404` |
| DELETE | `/cars/{id}` | route `id` | `OperationResult` | `200`, `401`, `403`, `404` |
| GET | `/cars/{id}/tech-spec` | route `id` | `OperationResult<CarDetailResponse>` | `200`, `404` |
| POST | `/cars/{id}/tech-spec` | `CarDetailRequest` (JSON) | `CarDetailResponse` | `201`, `400`, `401`, `403` |
| PATCH | `/cars/{id}/tech-spec` | `CarDetailRequest` (JSON) | `CarDetailResponse` | `200`, `400`, `401`, `403`, `404` |
| POST | `/cars/{id}/inquiries` | `CarInquiryRequest` (JSON) | `OperationResult` | `201`, `400`, `404` |
| GET | `/car-inquiries` | query `CarInquiryListParams` | `PagedResponse<CarInquiryViewModel>` | `200`, `401`, `403` |
| PATCH | `/car-inquiries/{id}/status` | `CarInquiryStatusRequest` (JSON) | `OperationResult` | `200`, `400`, `401`, `403`, `404` |

## 4) Accessory, Category & Common Catalog

| Method | Path | Input / Payload | Response data | Status code |
|---|---|---|---|---|
| GET | `/accessories` | query `AccessoriesPagingRequest` | `AccessoriesPagedResponse` | `200`, `400` |
| GET | `/accessories/{id}` | route `id` | `AccessoryDetailResponse` | `200`, `404` |
| POST | `/accessories` | `AccessoriesRequest` (multipart) | `AccessoryDetailResponse` | `201`, `400`, `401`, `403` |
| PUT | `/accessories/{id}` | `AccessoriesRequest` (multipart) | `AccessoryDetailResponse` | `200`, `400`, `401`, `403`, `404` |
| DELETE | `/accessories/{id}` | route `id` | `OperationResult` | `200`, `401`, `403`, `404` |
| GET | `/categories`, `/categories/{id}` | - | `OperationResult.data` | `200`, `404` |
| POST / PUT | `/categories`, `/categories/{id}` | `CategoryRequest` (JSON) | `OperationResult.data` | `201`/`200`, `400`, `401`, `403`, `404` |
| GET / POST / PUT | `/common/brands`, `/common/brands/{brandCode}` | `BrandRequest` (multipart) | `OperationResult.data` | `200`/`201`, `400`, `401`, `403`, `404` |
| GET / POST / PUT | `/common/brand-accessories`, `/common/brand-accessories/{name}` | `BrandAccessoryRequest` (multipart) | `OperationResult.data` | `200`/`201`, `400`, `401`, `403`, `404` |
| GET | `/common/bodytypes` | - | `OperationResult.data` | `200`, `404` |
| POST / PUT | `/common/body-types`, `/common/body-types/{bodyCode}` | multipart | `OperationResult.data` | `201`/`200`, `400`, `401`, `403`, `404` |
| GET | `/common/locations`, `/common/locations/{id}`, `/common/location?ip=` | - / query | `OperationResult.data` | `200`, `404` |
| GET | `/common/locations/nearby` | query `lat`, `lng`, `radius`, `type?` | `OperationResult<NearbyLocationResponse[]>` | `200` |

## 5) Cart

| Method | Path | Input / Payload | Response data | Status code |
|---|---|---|---|---|
| GET | `/cart` | - | `CartViewModel` | `200`, `401` |
| POST | `/cart/cars` | `{ carId, discountAmount? }` (JSON) | `OperationResult` | `200`, `400`, `401` |
| DELETE | `/cart/cars/{carId}` | route `carId` | `OperationResult` | `200`, `401`, `404` |
| POST | `/cart/accessories` | `{ accessoryId, quantity }` (JSON) | `OperationResult` | `200`, `400`, `401` |
| DELETE | `/cart/accessories/{accessoryId}` | route `accessoryId` | `OperationResult` | `200`, `401`, `404` |
| PATCH | `/cart/items` | `{ itemType, itemId, quantity }` (JSON) | `OperationResult` | `200`, `400`, `401` |
| DELETE | `/cart` | - | `OperationResult` | `200`, `401` |

## 6) Orders & Payment

| Method | Path | Input / Payload | Response data | Status code |
|---|---|---|---|---|
| GET | `/orders/payment/orders` | query `AdminOrderListParams` | `{ data, totalCount }` | `200`, `401`, `403` |
| GET | `/orders/payment/my-orders` | query `page`, `pageSize` | `{ data, totalCount }` | `200`, `401` |
| GET | `/orders/payment/order/{orderNumber}` | path param | `OperationResult<OrderViewModel>` | `200`, `401`, `403`, `404` |
| GET | `/orders/payment/order/{orderNumber}/payment-info` | path param | `OperationResult<PaymentInfoViewModel>` | `200`, `401`, `404` |
| POST | `/orders/payment/preview` | `OrderPreviewInput` (JSON) | `OperationResult<OrderPreviewResult>` | `200`, `400`, `401` |
| POST | `/orders/payment/order` | `CreateOrderInput` (JSON) + `Idempotency-Key?` | `OperationResult<CreateOrderResult>` | `201`, `400`, `401`, `409`, `422` |
| POST | `/orders/payment/order/{orderNumber}/check-payment` | path param | `CheckPaymentApiResponse` | `200`, `401`, `404` |
| POST | `/orders/payment/order/{orderNumber}/cash` | `RecordCashInput` (JSON) | `OperationResult<RecordCashResult>` | `200`, `400`, `401`, `403`, `404` |
| PATCH | `/orders/payment/order/{orderNumber}/status` | `{ status, notes? }` (JSON) | `OperationResult` | `200`, `400`, `401`, `403`, `404` |
| POST | `/orders/payment/order/{orderNumber}/cancel` | path param | `OperationResult` | `200`, `400`, `401`, `404`, `409` |
| GET | `/orders/payment/order/{orderNumber}/invoice-pdf` | path param | `application/pdf` binary | `200`, `401`, `403`, `404` |
| POST | `/orders/payment/order/{orderNumber}/send-invoice` | path param | `OperationResult` | `200`, `401`, `403`, `404` |
| GET | `/orders/payment/installment-plans` | query `carPrice?`, `downPayment?` | `OperationResult<InstallmentPlanViewModel[]>` | `200` |
| POST | `/orders/payment/promo/apply` | `{ code, orderTotal }` (JSON) | `OperationResult<ApplyPromoResult>` | `200`, `400`, `404` |
| GET | `/orders/payment/revenue-report` | query `fromDate?`, `toDate?`, `groupBy?` | `OperationResult<RevenueReport>` | `200`, `401`, `403` |
| POST | `/orders/payment/sepay-ipn` | `SepayWebhookPayload` + `Authorization: Apikey ...` | `{ success, message? }` | `200`, `400` |

## 7) Premium Plans, Service Catalog, Finance, Broadcast

| Method | Path | Input / Payload | Response data | Status code |
|---|---|---|---|---|
| GET | `/premium-plans` | query `isActive?` | `PremiumPlan[]` | `200` |
| GET | `/premium-plans/my-subscription` | - | `OperationResult<UserPremiumDto>` | `200`, `401`, `404` |
| GET | `/premium-plans/my-subscriptions` | query `SubscriptionHistoryQuery` | `SubscriptionHistoryResponse` | `200`, `401` |
| POST | `/premium-plans/subscribe` | `SubscribeRequest` (JSON) | `OperationResult<SubscribeResponseData>` | `200`/`201`, `400`, `401`, `409` |
| GET | `/premium-plans/subscribe/pending-qr` | - | `OperationResult<SubscribeResponseData>` | `200`, `401`, `404` |
| POST | `/premium-plans/subscribe/activate` | `{ paymentReference }` (JSON) | `OperationResult<ActivateSubscriptionResult>` | `200`, `400`, `401` |
| POST | `/premium-plans/subscribe/cancel-pending` | `{}` | `OperationResult` | `200`, `401`, `404` |
| POST | `/premium-plans/cancel`, `/premium-plans/renew` | `{}` | `OperationResult` | `200`, `400`, `401` |
| POST / PUT / DELETE | `/premium-plans`, `/premium-plans/{id}` | JSON | `OperationResult` | `201`/`200`, `400`, `401`, `403`, `404` |
| GET | `/premium-plans/admin/subscriptions` | query `AdminSubscriptionsQuery` | `AdminSubscriptionsResponse` | `200`, `401`, `403` |
| GET | `/services`, `/services/{id}` | query `ServiceCatalogQuery` | `ServiceCatalogListResult` / `ServiceCatalogViewModel` | `200`, `404` |
| POST / PUT / PATCH / DELETE | `/services`, `/services/{id}`, `/services/{id}/status` | JSON | `OperationResult` | `201`/`200`, `400`, `401`, `403`, `404` |
| GET | `/finance/summary`, `/finance/payroll-summary` | query `fromDate?`, `toDate?`, `groupBy?` | `FinanceSummary` / `FinancePayrollSummary` | `200`, `401`, `403` |
| GET / POST / PUT / DELETE | `/admin/broadcasts`, `/admin/broadcasts/{id}` | query / JSON `BroadcastRequest` | `BroadcastListResult` / `OperationResult` | `200`/`201`, `400`, `401`, `403`, `404` |
| POST | `/admin/broadcasts/{id}/send` | - | `OperationResult` | `200`, `401`, `403`, `404` |

## 8) HR

| Method | Path | Input / Payload | Response data | Status code |
|---|---|---|---|---|
| GET / POST / PUT / DELETE | `/hr/skills`, `/hr/skills/{id}` | `SkillRequest` (JSON) | `SkillViewModel` / `OperationResult` | `200`/`201`, `400`, `401`, `403`, `404` |
| GET / POST / PUT / DELETE | `/hr/technician-levels`, `/hr/technician-levels/{id}` | `TechnicianLevelRequest` (JSON) | `TechnicianLevelViewModel` / `OperationResult` | `200`/`201`, `400`, `401`, `403`, `404` |
| GET | `/hr/technicians`, `/available`, `/me`, `/{id}`, `/{id}/skills`, `/{id}/performance` | query / route | `TechnicianViewModel` / list / stats | `200`, `401`, `403`, `404` |
| POST / PUT / DELETE | `/hr/technicians`, `/{id}`, `/{id}/skills`, `/{id}/skills/{skillId}` | `TechnicianRequest` / `AssignSkillRequest` | `OperationResult` | `200`/`201`, `400`, `401`, `403`, `404` |
| GET / POST / PUT / PATCH / DELETE | `/hr/payrolls`, `/{id}`, `/{id}/pay` | `PayrollRequest` / `PayrollPaymentRequest` | `PayrollViewModel` / `OperationResult` | `200`/`201`, `400`, `401`, `403`, `404` |
| GET | `/hr/payrolls/preview` | query `staffId`, `year`, `month` | `OperationResult<PayrollPreview>` | `200`, `401`, `403` |
| POST | `/hr/payrolls/recalculate` | query `year`, `month` | `OperationResult<{ updated, period }>` | `200`, `401`, `403` |

## 9) Insurance

| Method | Path | Input / Payload | Response data | Status code |
|---|---|---|---|---|
| GET / POST / PUT / DELETE | `/insurance/companies`, `/{id}` | `InsuranceCompanyRequest` (multipart) | `InsuranceCompanyViewModel` / `OperationResult` | `200`/`201`, `400`, `401`, `403`, `404` |
| GET / POST / PUT / DELETE | `/insurance/packages`, `/{id}` | `InsurancePackageRequest` (JSON) | `InsurancePackageViewModel` / `OperationResult` | `200`/`201`, `400`, `401`, `403`, `404` |
| GET / POST / PATCH | `/insurance/policies`, `/expiring`, `/{id}`, `/{id}/cancel` | `InsurancePolicyRequest` (multipart) | `InsurancePolicyViewModel` / `OperationResult` | `200`/`201`, `400`, `401`, `403`, `404` |
| GET / POST / PATCH | `/insurance/claims`, `/{id}`, `/{id}/status` | `InsuranceClaimRequest` / `InsuranceClaimStatusRequest` | `InsuranceClaimViewModel` / `OperationResult` | `200`/`201`, `400`, `401`, `403`, `404` |

## 10) Workshop

| Method | Path | Input / Payload | Response data | Status code |
|---|---|---|---|---|
| GET / POST / PUT / PATCH / DELETE | `/workshop/customer-vehicles`, `/{id}`, `/{id}/maintenance-history`, `/{id}/mileage` | JSON | `CustomerVehicleViewModel` / `OperationResult` | `200`/`201`, `400`, `401`, `403`, `404` |
| GET / POST / PUT / PATCH | `/workshop/appointments`, `/{id}`, `/{id}/confirm`, `/{id}/cancel`, `/{id}/status` | JSON | `AppointmentViewModel` / `OperationResult` | `200`/`201`, `400`, `401`, `403`, `404` |
| POST | `/workshop/appointments/{id}/check-in` | `AppointmentCheckInRequest` (JSON) | `OperationResult<AppointmentCheckInResult>` | `200`/`201`, `400`, `401`, `403`, `404` |
| POST | `/workshop/appointments/{id}/send-reminder` | `{}` | `OperationResult` | `200`, `401`, `403`, `404` |
| GET | `/workshop/appointments/schedule-timeline` | query `date`, `locationId?` | timeline data | `200`, `401`, `403` |
| GET / POST / PATCH | `/workshop/work-orders`, `/{id}`, `/{id}/status`, `/{id}/assign-technician` | JSON | `WorkOrderViewModel` / `OperationResult` | `200`/`201`, `400`, `401`, `403`, `404` |
| POST / DELETE | `/workshop/work-orders/{id}/services`, `/{id}/parts` (+ `/{itemId}`) | JSON | `OperationResult` | `200`/`201`, `400`, `401`, `403`, `404` |
| POST / GET | `/workshop/work-orders/{id}/pay`, `/{id}/payment-info` | `WorkOrderPaymentRequest` / - | `OperationResult` / `WorkOrderPaymentInfoViewModel` | `200`, `400`, `401`, `403`, `404` |
| POST | `/workshop/work-orders/{id}/deliver`, `/{id}/confirm-delivery`, `/{id}/feedback` | JSON / - | `OperationResult` | `200`, `400`, `401`, `403`, `404` |
| GET | `/workshop/work-orders/maintenance-history` | query `vehicleId`, `page?`, `pageSize?` | `{ data, totalCount }` | `200`, `401` |

## 11) Reviews

| Method | Path | Input / Payload | Response data | Status code |
|---|---|---|---|---|
| GET | `/reviews/cars/{carId}`, `/stats`, `/detail/{reviewId}`, `/my` | query `page`, `pageSize` | `PagedResult` / `CarReviewStats` / `CarReviewViewModel` | `200`, `401`, `404` |
| POST / PUT / DELETE | `/reviews/cars`, `/reviews/cars/{reviewId}` | `CarReviewRequest` (JSON) | `CarReviewViewModel` / `OperationResult` | `200`/`201`, `400`, `401`, `404` |
| POST | `/reviews/cars/{reviewId}/helpful`, `/report` | JSON | `OperationResult` | `200`, `400`, `401`, `404` |
| GET | `/reviews/admin` | query `status?`, `page`, `pageSize` | `PagedResult<CarReviewViewModel>` | `200`, `401`, `403` |
| PUT | `/reviews/admin/{reviewId}/moderate` | `ModerateReviewRequest` (JSON) | `CarReviewViewModel` | `200`, `400`, `401`, `403`, `404` |
| GET | `/reviews/services/technician/{id}` (+ `/stats`), `/location/{id}` (+ `/stats`), `/work-order/{id}`, `/my`, `/{id}`, `/detail/{id}` | query | `PagedResult` / `ServiceReviewStats` / `ServiceReviewViewModel` | `200`, `401`, `404` |
| POST / DELETE | `/reviews/services`, `/reviews/services/{reviewId}`, `/reviews/services/{reviewId}/respond` | JSON | `ServiceReviewViewModel` | `200`/`201`, `400`, `401`, `403`, `404` |

## 12) Chat & AI Chatbot

| Method | Path | Input / Payload | Response data | Status code |
|---|---|---|---|---|
| GET | `/chat/conversations`, `/staff`, `/{id}`, `/{id}/messages` | query (`view`, `page`, `pageSize`, `q`) | `PagedResult` / `ConversationDetailViewModel` | `200`, `401`, `403`, `404` |
| POST | `/chat/conversations`, `/chat/messages` | JSON | `{ conversationID, conversationUUID }` / `{ messageID }` | `200`/`201`, `400`, `401` |
| PUT | `/chat/conversations/{id}/assign`, `/respond-assign`, `/close`, `/read` | JSON | `OperationResult` | `200`, `400`, `401`, `403`, `404` |
| PUT | `/chat/messages/{messageId}/pin?pin=true\|false` | query `pin` | `OperationResult` | `200`, `401`, `403`, `404` |
| GET | `/ai/sessions`, `/sessions/search`, `/sessions/{id}`, `/sessions/{id}/messages`, `/quota` | query (`q`, `page`, `pageSize`) | `PagedResult` / `ChatSessionDetail` / quota | `200`, `401`, `404` |
| POST / PUT / DELETE | `/ai/sessions`, `/sessions/{id}/rename`, `/sessions/{id}`, `/chat`, `/messages/{id}/feedback` | JSON | `OperationResult` | `200`/`201`, `400`, `401`, `404` |
| GET / POST / PUT / DELETE | `/ai/kb`, `/ai/kb/{docId}` | query / `KnowledgeBaseRequest` | `{ data, totalCount }` / `OperationResult` | `200`/`201`, `400`, `401`, `403`, `404` |
