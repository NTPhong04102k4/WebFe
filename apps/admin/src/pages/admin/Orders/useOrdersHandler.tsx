import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";
import { useAdminOrders, useRevenue } from "@soldcars/shared/query/order/useOrderQueries";
import { monthRangeLocal } from "@soldcars/shared/common/utils/localDate";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import { canViewSalesRevenue } from "@soldcars/shared/common/utils/roles";

const fmt = (v: number | null | undefined) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(v ?? 0);

export const ORDER_STATUS_COLORS: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  Approved: "bg-sky-100 text-sky-700 dark:bg-sky-900/40 dark:text-sky-300",
  Viewed: "bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300",
  Deposited: "bg-teal-100 text-teal-700 dark:bg-teal-900/40 dark:text-teal-300",
  Confirmed: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300",
  Delivered: "bg-lime-100 text-lime-700 dark:bg-lime-900/40 dark:text-lime-300",
  Processing: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  Completed: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  Cancelled: "bg-red-50 text-red-600 dark:bg-red-900/50 dark:text-red-200",
  Refunded: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
};

export const ORDER_STATUS_LABELS: Record<string, string> = {
  Pending: "Chờ xử lý",
  Approved: "Đã duyệt",
  Viewed: "Đã xem xe",
  Deposited: "Đã cọc",
  Confirmed: "Đã thanh toán đủ",
  Delivered: "Đã giao xe",
  Processing: "Đang xử lý",
  Completed: "Hoàn thành",
  Cancelled: "Đã huỷ",
  Refunded: "Đã hoàn tiền",
};

export const PAY_STATUS_LABELS: Record<string, string> = {
  Paid: "Đã thanh toán",
  Pending: "Chờ thanh toán",
  PartialPaid: "Thanh toán một phần",
  Unpaid: "Chưa thanh toán",
  Failed: "Thanh toán thất bại",
  Refunded: "Đã hoàn tiền",
};

export const PAY_STATUS_COLORS: Record<string, string> = {
  Paid: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  Pending: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
  PartialPaid: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  Unpaid: "bg-orange-100 text-orange-700 dark:bg-orange-900/40 dark:text-orange-300",
  Failed: "bg-red-50 text-red-600 dark:bg-red-900/50 dark:text-red-200",
  Refunded: "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300",
};

function escapeCsvCell(value: unknown): string {
  const s = value == null ? "" : String(value);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function formatOrdersCsv(
  orders: Array<{
    orderNumber: string;
    customerName?: string | null;
    customerEmail?: string | null;
    totalAmount: number;
    orderStatus: string;
    paymentStatus: string;
    paymentDate?: string | null;
    createdDate?: string | null;
  }>
): string {
  const header = "Mã đơn,Khách hàng,Email,Tổng tiền,Đơn hàng,Thanh toán,Ngày tạo";
  const rows = orders.map((o) =>
    [
      o.orderNumber,
      o.customerName ?? "",
      o.customerEmail ?? "",
      o.totalAmount,
      ORDER_STATUS_LABELS[o.orderStatus] ?? o.orderStatus,
      PAY_STATUS_LABELS[o.paymentStatus] ?? o.paymentStatus,
      o.createdDate ?? "",
    ]
      .map(escapeCsvCell)
      .join(",")
  );
  return `\uFEFF${[header, ...rows].join("\n")}`;
}

const PAGE_SIZE = 20;

export function useOrdersHandler() {
  const [page, setPage] = useState(1);
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [selectedOrderNumber, setSelectedOrderNumber] = useState<string | null>(null);

  const { from: monthStart, to: monthEnd } = useMemo(
    () => monthRangeLocal(new Date()),
    []
  );

  const params = {
    page,
    pageSize: PAGE_SIZE,
    keyword: keyword || undefined,
    status: status || undefined,
    fromDate: fromDate || undefined,
    toDate: toDate || undefined,
  };

  const { data, isLoading, isFetching, refetch } = useAdminOrders(params);
  // Báo cáo doanh thu: SalesManager và Kế toán (QĐ-02 Q2, theo chi nhánh); role khác không gọi để tránh 403.
  const canViewRevenue = useAuthStore((s) => canViewSalesRevenue(s.user?.role));
  const revenueQ = useRevenue(
    { fromDate: monthStart, toDate: monthEnd, groupBy: "Month" },
    { enabled: canViewRevenue }
  );
  const pendingQ = useAdminOrders({ page: 1, pageSize: 1, status: "Pending" });
  const processingQ = useAdminOrders({ page: 1, pageSize: 1, status: "Processing" });

  const orders = data?.data ?? [];
  const total = data?.totalCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const pendingCount = (pendingQ.data?.totalCount ?? 0) + (processingQ.data?.totalCount ?? 0);

  const hasFilters = Boolean(keyword || status || fromDate || toDate);

  const clearFilters = () => {
    setKeyword("");
    setStatus("");
    setFromDate("");
    setToDate("");
    setPage(1);
  };

  const exportCsv = () => {
    const csv = formatOrdersCsv(orders);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `orders-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const columns = useMemo<ColumnDef<(typeof orders)[0]>[]>(
    () => [
      {
        accessorKey: "orderNumber",
        header: "Mã đơn",
        cell: ({ getValue }) => (
          <span className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
            {String(getValue())}
          </span>
        ),
      },
      {
        id: "customer",
        header: "Khách hàng",
        cell: ({ row }) => (
          <div>
            <p className="font-medium text-slate-700 dark:text-slate-200">{row.original.customerName ?? "—"}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400">{row.original.customerEmail ?? "—"}</p>
          </div>
        ),
      },
      {
        accessorKey: "totalAmount",
        header: "Tổng tiền",
        cell: ({ getValue }) => (
          <span className="font-semibold text-slate-800 dark:text-slate-100">
            {fmt(Number(getValue()))}
          </span>
        ),
      },
      {
        accessorKey: "orderStatus",
        header: "Đơn hàng",
        cell: ({ getValue }) => {
          const s = String(getValue());
          return (
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${ORDER_STATUS_COLORS[s] ?? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}>
              {ORDER_STATUS_LABELS[s] ?? s}
            </span>
          );
        },
      },
      {
        accessorKey: "paymentStatus",
        header: "Thanh toán",
        cell: ({ getValue }) => {
          const s = String(getValue());
          return (
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${PAY_STATUS_COLORS[s] ?? "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"}`}>
              {PAY_STATUS_LABELS[s] ?? s}
            </span>
          );
        },
      },
      {
        // Trước đây đọc paymentDate nên đơn chưa thanh toán luôn hiện "—".
        accessorKey: "createdDate",
        header: "Ngày tạo",
        cell: ({ getValue }) => {
          const v = getValue();
          return (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {v ? new Date(String(v)).toLocaleDateString("vi-VN") : "—"}
            </span>
          );
        },
      },
      {
        id: "actions",
        header: "Hành động",
        enableSorting: false,
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => setSelectedOrderNumber(row.original.orderNumber)}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>Chi tiết</span>
          </button>
        ),
      },
    ],
    []
  );

  return {
    page, setPage,
    keyword, setKeyword,
    status, setStatus,
    fromDate, setFromDate,
    toDate, setToDate,
    monthStart, monthEnd,
    selectedOrderNumber, setSelectedOrderNumber,
    data, isLoading, isFetching, refetch,
    revenueQ, canViewRevenue, pendingQ, processingQ,
    orders, total, totalPages, pendingCount,
    hasFilters, clearFilters, exportCsv,
    columns,
  };
}
