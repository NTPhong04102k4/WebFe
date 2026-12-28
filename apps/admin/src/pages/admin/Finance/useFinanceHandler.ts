import { useMemo, useState } from "react";
import {
  useFinanceRevenue,
  useFinanceSummary,
} from "@soldcars/shared/query/finance/useFinanceQueries";
import { useLocationList } from "@soldcars/shared/query/location/useLocationQueries";
import { getCurrentMonthRange, groupByFromRange, toISO } from "./financeHelpers";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import { canViewSalesRevenue } from "@soldcars/shared/common/utils/roles";

export function useFinanceHandler() {
  const defaultRange = useMemo(() => getCurrentMonthRange(), []);
  const [fromDate, setFromDate] = useState(defaultRange.from);
  const [toDate, setToDate] = useState(defaultRange.to);

  const isCurrentMonth =
    fromDate === defaultRange.from && toDate === defaultRange.to;
  const groupBy = groupByFromRange(fromDate, toDate);

  // SalesManager trụ sở chọn được chi nhánh; người khác bị server khoá về chi nhánh mình.
  // Quản lý xưởng (QĐ-02 Q1) chỉ có phần xưởng: không gọi báo cáo doanh thu bán hàng (server trả 403).
  const [locationId, setLocationId] = useState<number | undefined>(undefined);
  const role = useAuthStore((s) => s.user?.role);
  const salesRevenueVisible = canViewSalesRevenue(role);

  const summaryQ = useFinanceSummary({ fromDate, toDate, groupBy, locationId });
  const revenueQ = useFinanceRevenue({ fromDate, toDate, groupBy, locationId }, { enabled: salesRevenueVisible });
  const { data: locations = [] } = useLocationList();

  const summary = summaryQ.data;
  const canChooseBranch = summary?.canChooseBranch ?? false;
  const scopedLocationId = summary?.locationId ?? null;
  const branchName =
    scopedLocationId == null
      ? "Tất cả chi nhánh"
      : locations.find((l) => l.locationID === scopedLocationId)?.locationName ?? `Chi nhánh #${scopedLocationId}`;
  const fallbackExpense = 0;

  const totalRevenue = summary?.totalRevenue ?? revenueQ.data?.totalRevenue ?? 0;
  const orderRevenue = summary?.orderRevenue ?? revenueQ.data?.totalRevenue ?? 0;
  const workshopRevenue = summary?.workshopRevenue ?? 0;
  const cashRevenue = summary?.cashRevenue ?? 0;
  const transferRevenue = summary?.transferRevenue ?? 0;
  const totalExpense = summary?.totalExpense ?? fallbackExpense;
  const payrollExpense = summary?.payrollExpense ?? fallbackExpense;
  const partsExpense = summary?.partsExpense ?? 0;
  const grossProfit = summary?.grossProfit ?? totalRevenue - totalExpense;
  const totalOrders = summary?.totalOrders ?? revenueQ.data?.totalOrders ?? 0;
  const totalWorkOrders = summary?.totalWorkOrders ?? 0;

  const isLoading = summaryQ.isLoading || revenueQ.isLoading;
  const timeline = summary?.timeline ?? [];
  const currentPeriodLabel = toISO(new Date()).slice(0, 7);

  const handleReset = () => {
    const fresh = getCurrentMonthRange();
    setFromDate(fresh.from);
    setToDate(fresh.to);
  };

  return {
    salesRevenueVisible,
    fromDate,
    toDate,
    setFromDate,
    setToDate,
    isCurrentMonth,
    groupBy,
    locationId,
    setLocationId,
    locations,
    canChooseBranch,
    branchName,
    isLoading,
    totalRevenue,
    orderRevenue,
    workshopRevenue,
    cashRevenue,
    transferRevenue,
    totalExpense,
    payrollExpense,
    partsExpense,
    grossProfit,
    totalOrders,
    totalWorkOrders,
    timeline,
    currentPeriodLabel,
    summaryQ,
    handleReset,
  };
}
