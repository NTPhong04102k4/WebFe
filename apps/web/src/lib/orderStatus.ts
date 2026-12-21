const ORDER_STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  Pending:    { label: "Chờ xác nhận", className: "bg-slate-100 text-slate-700" },
  Approved:   { label: "Đã duyệt",     className: "bg-sky-100 text-sky-700" },
  Viewed:     { label: "Đã xem xe",    className: "bg-cyan-100 text-cyan-700" },
  Deposited:  { label: "Đã đặt cọc",   className: "bg-amber-100 text-amber-700" },
  Confirmed:  { label: "Đã xác nhận",  className: "bg-blue-100 text-blue-700" },
  Processing: { label: "Đang xử lý",   className: "bg-indigo-100 text-indigo-700" },
  Delivered:  { label: "Đã giao",      className: "bg-green-100 text-green-700" },
  Completed:  { label: "Hoàn tất",     className: "bg-emerald-100 text-emerald-700" },
  Cancelled:  { label: "Đã hủy",       className: "bg-slate-100 text-slate-500" },
};

const PAYMENT_STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  Pending:     { label: "Chờ thanh toán",      className: "bg-amber-100 text-amber-700" },
  PartialPaid: { label: "Thanh toán một phần", className: "bg-blue-100 text-blue-700" },
  Paid:        { label: "Đã thanh toán",       className: "bg-green-100 text-green-700" },
  Failed:      { label: "Thất bại",            className: "bg-red-100 text-red-700" },
  Refunded:    { label: "Hoàn tiền",           className: "bg-purple-100 text-purple-700" },
};

const ORDER_TYPE_LABELS: Record<string, string> = {
  Car: "Xe",
  Accessory: "Phụ kiện",
  Mixed: "Xe & phụ kiện",
};

const DEFAULT_BADGE_CLASS = "bg-slate-100 text-slate-600";

export function getOrderStatusLabel(status: string | null | undefined): string {
  if (!status) return "Không xác định";
  return ORDER_STATUS_CONFIG[status]?.label ?? "Không xác định";
}

export function getOrderStatusBadgeClass(
  status: string | null | undefined,
): string {
  if (!status) return DEFAULT_BADGE_CLASS;
  return ORDER_STATUS_CONFIG[status]?.className ?? DEFAULT_BADGE_CLASS;
}

export function getPaymentStatusLabel(
  status: string | null | undefined,
): string {
  if (!status) return "Không xác định";
  return PAYMENT_STATUS_CONFIG[status]?.label ?? "Không xác định";
}

export function getPaymentStatusBadgeClass(
  status: string | null | undefined,
): string {
  if (!status) return DEFAULT_BADGE_CLASS;
  return PAYMENT_STATUS_CONFIG[status]?.className ?? DEFAULT_BADGE_CLASS;
}

export function getOrderTypeLabel(type: string | null | undefined): string {
  if (!type) return "Khác";
  return ORDER_TYPE_LABELS[type] ?? "Khác";
}

/** Đơn có xe (Car/Mixed) chỉ nhận tiền sau khi khách đã xem xe — khớp OrderStages.AcceptsPayment ở backend. */
const CAR_ORDER_TYPES = new Set(["car", "mixed"]);
const CAR_PAYABLE_STATUSES = new Set(["Viewed", "Deposited"]);

export function isAwaitingPayment(o: {
  paymentStatus?: string | null;
  orderStatus?: string | null;
  orderType?: string | null;
}): boolean {
  if (o.paymentStatus !== "Pending" && o.paymentStatus !== "PartialPaid") return false;
  if (o.orderStatus === "Cancelled") return false;
  // Đơn xe đang chờ duyệt / chờ xem xe: chưa có thông tin chuyển khoản, không hiện khung thanh toán.
  if (o.orderType && CAR_ORDER_TYPES.has(o.orderType.toLowerCase()))
    return CAR_PAYABLE_STATUSES.has(o.orderStatus ?? "");
  return true;
}

export function shouldPollOrder(
  o: { paymentStatus?: string | null; orderStatus?: string | null; orderType?: string | null } | undefined,
): boolean {
  if (!o) return true;
  if (o.orderStatus === "Cancelled") return false;
  if (
    o.paymentStatus === "Paid" ||
    o.paymentStatus === "Failed" ||
    o.paymentStatus === "Refunded"
  ) {
    return false;
  }
  return isAwaitingPayment(o);
}
