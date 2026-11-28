# Module: Service Catalog (`/services`)

Nguồn FE: `src/services/api/functions/serviceCatalog/serviceCatalog.api.ts`.

## Endpoints

| Method | Path | Auth | Payload / Query | Response |
|--------|------|------|-----------------|----------|
| GET | `/services` | Public | Query: `ServiceCatalogQuery` | `ServiceCatalogListResult` |
| GET | `/services/{id}` | Public | — | `ServiceCatalogViewModel` |
| POST | `/services` | Admin, SuperAdmin | JSON `ServiceCatalogRequest` | `OperationResult<number>` |
| PUT | `/services/{id}` | Admin, SuperAdmin | JSON `ServiceCatalogRequest` | `OperationResult` |
| PATCH | `/services/{id}/status` | Admin, SuperAdmin | JSON `ServiceCatalogStatusRequest` | `OperationResult` |
| DELETE | `/services/{id}` | Admin, SuperAdmin | — | `OperationResult` |
