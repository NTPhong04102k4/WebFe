# Module: Premium Plans & Subscriptions (`/premium-plans`)

Nguồn FE: `src/services/api/functions/premium/premium.api.ts`.

## Endpoints

| Method | Path | Auth | Payload / Query | Response |
|--------|------|------|-----------------|----------|
| GET | `/premium-plans` | Public | Query: `isActive?: boolean` | `PremiumPlan[]` |
| GET | `/premium-plans/my-subscription` | Customer | — | `OperationResult<UserPremiumDto>` (`404` nếu chưa đăng ký) |
| GET | `/premium-plans/my-subscriptions` | Customer | Query: `SubscriptionHistoryQuery` | `SubscriptionHistoryResponse` |
| POST | `/premium-plans/subscribe` | Customer | `SubscribeRequest` | `OperationResult<SubscribeResponseData>` (QR SePay + sub `PENDING`) |
| GET | `/premium-plans/subscribe/pending-qr` | Customer | — | `OperationResult<SubscribeResponseData>` (lấy lại QR sub `PENDING`) |
| POST | `/premium-plans/subscribe/activate` | Customer | `{ paymentReference }` | `OperationResult<ActivateSubscriptionResult>` |
| POST | `/premium-plans/subscribe/cancel-pending` | Customer | `{}` | `OperationResult` (`404` nếu không có `PENDING`) |
| POST | `/premium-plans/cancel` | Customer | `{}` | `OperationResult` |
| POST | `/premium-plans/renew` | Customer | `{}` | `OperationResult<SubscribeResponseData>` |
| POST | `/premium-plans` | Admin, SuperAdmin | `PremiumPlanCreateRequest` | `OperationResult<PremiumPlan>` |
| PUT | `/premium-plans/{id}` | Admin, SuperAdmin | `PremiumPlanUpdateRequest` | `OperationResult<PremiumPlan>` |
| DELETE | `/premium-plans/{id}` | Admin, SuperAdmin | — | `OperationResult<DeletePlanResult>` (`isDeprecated: boolean`) |
| GET | `/premium-plans/admin/subscriptions` | Admin, SuperAdmin, Staff | Query: `AdminSubscriptionsQuery` | `AdminSubscriptionsResponse` |
