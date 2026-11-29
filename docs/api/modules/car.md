# Module: Cars & Car Inquiries (`/cars`, `/car-inquiries`)

## Cars (`/cars`)

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| GET | `/cars` | Public (Bearer optional) | query `CarPagingRequest` | `OperationResult.data = { data, totalCount }` |
| GET | `/cars/statuses` | Public | none | `OperationResult.data = CarStatusResponse[]` |
| GET | `/cars/stats` | Public / Admin | none | `OperationResult.data = CarStatsResponse` |
| GET | `/cars/{id}` | Public | route `id` | `OperationResult.data = CarDetailView` |
| POST | `/cars` | Admin, SuperAdmin | multipart `CarRequest` | `201 OperationResult.data = CarDetailResponse` |
| PUT | `/cars/{id}` | Admin, SuperAdmin | multipart `CarRequest` | `OperationResult.data = CarDetailResponse` |
| DELETE | `/cars/{id}` | Admin, SuperAdmin | route `id` | `OperationResult` |
| GET | `/cars/{id}/tech-spec` | Public | route `id` | `OperationResult.data = CarDetailResponse` (`404` nếu chưa có) |
| POST | `/cars/{id}/tech-spec` | Admin, SuperAdmin | JSON `CarDetailRequest` | `201 OperationResult.data = CarDetailResponse` |
| PATCH | `/cars/{id}/tech-spec` | Admin, SuperAdmin | JSON `CarDetailRequest` | `OperationResult.data = CarDetailResponse` |
| POST | `/cars/{id}/inquiries` | Public / Customer | JSON `CarInquiryRequest` | `OperationResult` |

### Query: `GET /cars`

| Param | Description |
|---|---|
| `pageIndex` | Page number (default `1`) |
| `pageSize` | Page size (default `10`) |
| `search`, `carName` | Optional keyword search |
| `bodyCode` | Optional body type filter |
| `brandCode` | Optional brand filter |
| `priceFrom`, `priceTo` | Optional price range |
| `statusCodes` | Optional comma-separated status codes (multi-select) |
| `conditions` | Optional comma-separated car conditions |

### Multipart: `CarRequest`

Main fields: `carCode`, `vin`, `carName`, `brandID`, `modelName`, `modelYear`, `bodyTypeID`, `statusID`, `condition`, `locationID`, `price`, `importPrice`, `salePrice`, `engineSize`, `fuelType`, `transmission`, `driveType`, `doors`, `seats`, `color`, `mileage`, `detailedDescription`, `shortDescription`, `isFeature`, `createdBy`.

Files:

| Field | Rule |
|---|---|
| `imageFiles` | optional image files, max 10MB each |
| `videoFile` | optional video file, max 50MB |

---

## Car Inquiries (`/car-inquiries`)

Quản lý danh sách khách hàng đăng ký quan tâm xe (đặc biệt xe hết hàng).

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| GET | `/car-inquiries` | Admin, SuperAdmin, Staff | query `CarInquiryListParams` | `PagedResponse<CarInquiryViewModel>` |
| PATCH | `/car-inquiries/{id}/status` | Admin, SuperAdmin, Staff | JSON `CarInquiryStatusRequest` | `OperationResult` |
