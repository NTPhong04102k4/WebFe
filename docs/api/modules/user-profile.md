# Module: User Profile (`/user`, `/user/files`)

## Profile (Customer)

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| GET | `/user/{gmailOrUserName}` | Bearer | route email or username | `OperationResult.data = user` |
| PATCH | `/user/profile` | Customer | multipart `UpdateUserProfilesInput` | `OperationResult.data = update result` |
| PATCH | `/user/changepassword` | Customer | query `passwordOld`, `newPassword`, `username` | `OperationResult` |
| PATCH | `/user/forgetPassword?email={email}` | Public | query `email` | `OperationResult` |
| POST | `/user/verifyOtpForPassword` | Public | JSON `VerifyOtpForPasswordRequest` | `OperationResult` |
| POST | `/user/resetPasswordWithTemp` | Public | JSON `ResetPasswordWithTempRequest` | `OperationResult` |
| POST | `/user/send-gmail-message` | Customer | JSON `GmailMessageRequest` (`subject`, `message`) | `OperationResult` |
| PATCH | `/user/fcm-token` | Customer | JSON `{ token }` | `OperationResult` |

> Lưu ý: không gọi `/user/detail` vì sẽ khớp nhầm route catch-all `GET /user/{gmailOrUserName}`.

## Admin Users (`/user/admin/users`)

| Method | Path | Auth | Query | Response |
|---|---|---|---|---|
| GET | `/user/admin/users` | Admin, SuperAdmin, Staff | `page`, `pageSize`, `search`, `email`, `username`, `phone`, `fromDate`, `toDate`, `isActive`, `isLocked`, `sortBy`, `sortDir` | `PagedUsersResponse` / `OperationResult<PagedUsersResponse>` |
| GET | `/user/admin/users/recent/7-days` | Admin, SuperAdmin, Staff | `page`, `pageSize` | Alias lọc 7 ngày gần nhất |
| GET | `/user/admin/users/recent/30-days` | Admin, SuperAdmin, Staff | `page`, `pageSize` | Alias lọc 30 ngày gần nhất |
| GET | `/user/admin/users/all` | Admin, SuperAdmin, Staff | `page`, `pageSize` | Alias lấy toàn bộ user |

## Upload

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| POST | `/user/files/upload` | Bearer (`[Authorize]`) | multipart `file` | `{ url }` (lỗi: `422` validation, `503` storage) |
