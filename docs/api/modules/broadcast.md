# Module: Broadcast (`/admin/broadcasts`)

Nguồn FE: `src/services/api/functions/broadcast/broadcast.api.ts`.

## Endpoints

| Method | Path | Auth | Payload / Query | Response |
|--------|------|------|-----------------|----------|
| GET | `/admin/broadcasts` | Admin, SuperAdmin | Query: `BroadcastQueryRequest` | `BroadcastListResult` |
| GET | `/admin/broadcasts/{id}` | Admin, SuperAdmin | — | `OperationResult<BroadcastViewModel>` |
| POST | `/admin/broadcasts` | Admin, SuperAdmin | JSON `BroadcastRequest` | `OperationResult` |
| PUT | `/admin/broadcasts/{id}` | Admin, SuperAdmin | JSON `BroadcastRequest` | `OperationResult` |
| DELETE | `/admin/broadcasts/{id}` | Admin, SuperAdmin | — | `OperationResult` |
| POST | `/admin/broadcasts/{id}/send` | Admin, SuperAdmin | — | `OperationResult` (gửi ngay thông báo broadcast) |
