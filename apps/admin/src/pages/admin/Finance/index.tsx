import { TrendingUp, CalendarRange, RotateCcw } from "lucide-react";
import { Input } from "@ntphong04102k4/core-sdk";

import { RevenueChart } from "./RevenueChart";
import { FinanceSummaryCards } from "./components/FinanceSummaryCards";
import { FinanceTimelineTable } from "./components/FinanceTimelineTable";
import { useFinanceHandler } from "./useFinanceHandler";

export default function AdminFinancePage() {
  const h = useFinanceHandler();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-6 w-6 text-emerald-500" />
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">Tổng quan Tài chính</h1>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            {h.isCurrentMonth ? h.fromDate.slice(0, 7) : `${h.fromDate} → ${h.toDate}`}
          </span>
          {!h.canChooseBranch && h.summaryQ.data && (
            <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
              {h.branchName}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {h.canChooseBranch && (
            <select
              aria-label="Chi nhánh"
              value={h.locationId ?? ""}
              onChange={(e) => h.setLocationId(e.target.value ? Number(e.target.value) : undefined)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-sm text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="">Tất cả chi nhánh</option>
              {h.locations.map((l) => (
                <option key={l.locationID} value={l.locationID}>
                  {l.locationName}
                </option>
              ))}
            </select>
          )}
          <CalendarRange className="h-4 w-4 text-slate-400" />
          <Input
            type="date"
            value={h.fromDate}
            max={h.toDate}
            onChange={(e) => h.setFromDate(e.target.value)}
            className="w-auto"
          />
          <span className="text-xs text-slate-400">đến</span>
          <Input
            type="date"
            value={h.toDate}
            min={h.fromDate}
            onChange={(e) => h.setToDate(e.target.value)}
            className="w-auto"
          />
          {!h.isCurrentMonth && (
            <button
              onClick={h.handleReset}
              className="flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs text-slate-500 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-400 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Tháng này
            </button>
          )}
        </div>
      </div>

      <FinanceSummaryCards
        isLoading={h.isLoading}
        totalRevenue={h.totalRevenue}
        orderRevenue={h.orderRevenue}
        workshopRevenue={h.workshopRevenue}
        cashRevenue={h.cashRevenue}
        transferRevenue={h.transferRevenue}
        totalExpense={h.totalExpense}
        payrollExpense={h.payrollExpense}
        partsExpense={h.partsExpense}
        grossProfit={h.grossProfit}
        totalOrders={h.totalOrders}
        totalWorkOrders={h.totalWorkOrders}
        hideOrderRevenue={!h.salesRevenueVisible}
      />

      <RevenueChart
        fromDate={h.fromDate}
        toDate={h.toDate}
        groupBy={h.groupBy}
        summaryTimeline={h.timeline}
        summaryLoading={h.summaryQ.isLoading}
        locationId={h.locationId}
      />

      <FinanceTimelineTable
        timeline={h.timeline}
        currentPeriodLabel={h.currentPeriodLabel}
        fromDate={h.fromDate}
        toDate={h.toDate}
        orderRevenue={h.orderRevenue}
        workshopRevenue={h.workshopRevenue}
        payrollExpense={h.payrollExpense}
        partsExpense={h.partsExpense}
        totalRevenue={h.totalRevenue}
        grossProfit={h.grossProfit}
      />

    </div>
  );
}
