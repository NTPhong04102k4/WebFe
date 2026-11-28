# Module: Finance (`/finance`)

Nguồn FE: `src/services/api/functions/finance/finance.api.ts`.

## Endpoints

| Method | Path | Auth | Query | Response |
|--------|------|------|-------|----------|
| GET | `/finance/summary` | Admin, SuperAdmin | `fromDate?`, `toDate?`, `groupBy?: "Day" \| "Month"` | `FinanceSummary` (`orderRevenue`, `workshopRevenue`, `totalRevenue`, `cashRevenue`, `transferRevenue`, `payrollExpense`, `partsExpense`, `totalExpense`, `grossProfit`, `totalOrders`, `totalWorkOrders`, `timeline[]`) |
| GET | `/finance/payroll-summary` | Admin, SuperAdmin | `fromDate?`, `toDate?` | `FinancePayrollSummary` (`totalBaseSalary`, `totalBonus`, `totalCommission`, `totalNetSalary`, `totalStaffPaid`, `byPeriod[]`) |
