import { useMemo, useState } from "react";
import {
  useFinanceRevenue,
  useFinancePayrolls,
  useFinanceSummary,
  useFinancePayrollSummary,
} from "@soldcars/shared/query/finance/useFinanceQueries";
import { getCurrentMonthRange, groupByFromRange, toISO } from "./financeHelpers";

export function useFinanceHandler() {
  const defaultRange = useMemo(() => getCurrentMonthRange(), []);
  const [fromDate, setFromDate] = useState(defaultRange.from);
  const [toDate, setToDate] = useState(defaultRange.to);

  const isCurrentMonth =
    fromDate === defaultRange.from && toDate === defaultRange.to;
  const groupBy = groupByFromRange(fromDate, toDate);

  const summaryQ = useFinanceSummary({ fromDate, toDate, groupBy });
  const revenueQ = useFinanceRevenue({ fromDate, toDate, groupBy });
  const payrollQ = useFinancePayrolls({ fromDate, toDate, page: 1, pageSize: 1000 });
  const payrollSummaryQ = useFinancePayrollSummary({ fromDate, toDate });

  const summary = summaryQ.data;
  const payrolls = payrollQ.data?.data ?? [];
  const fallbackExpense = payrolls.reduce((s, p) => s + p.netSalary, 0);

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
    fromDate,
    toDate,
    setFromDate,
    setToDate,
    isCurrentMonth,
    groupBy,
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
    payrolls,
    payrollQ,
    payrollSummaryQ,
    summaryQ,
    handleReset,
  };
}
