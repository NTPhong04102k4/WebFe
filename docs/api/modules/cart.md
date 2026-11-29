# Module: Cart (`/cart`)

Nguồn FE: `src/services/api/functions/cart/cart.api.ts`.

## Endpoints

| Method | Path | Auth | Payload | Response |
|--------|------|------|---------|----------|
| GET | `/cart` | Customer | — | `CartViewModel` / `OperationResult<CartViewModel>` |
| POST | `/cart/cars` | Customer | `{ carId, discountAmount? }` | `OperationResult` |
| DELETE | `/cart/cars/{carId}` | Customer | — | `OperationResult` |
| POST | `/cart/accessories` | Customer | `{ accessoryId, quantity }` | `OperationResult` |
| DELETE | `/cart/accessories/{accessoryId}` | Customer | — | `OperationResult` |
| PATCH | `/cart/items` | Customer | `{ itemType: "accessory", itemId, quantity }` (`quantity = 0` → xóa) | `OperationResult` |
| DELETE | `/cart` | Customer | — | `OperationResult` (xóa sạch giỏ) |

## Response — `CartViewModel`

`userId`, `updatedAt`, `totalItems`, `subTotal`, `taxAmount`, `totalAmount`, `hasUnavailableItems`, `cars: CartCarItem[]`, `accessories: CartAccessoryItem[]`.
