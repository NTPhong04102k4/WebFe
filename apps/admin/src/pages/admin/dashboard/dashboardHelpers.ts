export const DASHBOARD_APPOINTMENT_STATUS_LABEL: Record<string, string> = {
  Pending: "Chờ xác nhận",
  Scheduled: "Đã lên lịch",
  Confirmed: "Đã xác nhận",
  "In-Progress": "Đang thực hiện",
  Completed: "Hoàn thành",
  Cancelled: "Đã hủy",
  NoShow: "Khách không đến",
};

export const DASHBOARD_WORK_ORDER_STATUS_LABEL: Record<string, string> = {
  Open: "Mở phiếu",
  InProgress: "Đang sửa chữa",
  WaitingParts: "Chờ phụ tùng",
  QualityCheck: "Kiểm tra chất lượng",
  Completed: "Hoàn thành",
  AwaitingHandover: "Chờ bàn giao",
  Delivered: "Đã giao xe",
  Cancelled: "Đã hủy",
};

export const DASHBOARD_ORDER_STATUS_LABEL: Record<string, string> = {
  Pending: "Chờ xử lý",
  Confirmed: "Đã xác nhận",
  Processing: "Đang xử lý",
  Completed: "Hoàn thành",
  Cancelled: "Đã hủy",
};

export const DASHBOARD_PAYMENT_STATUS_LABEL: Record<string, string> = {
  Pending: "Chờ thanh toán",
  PartialPaid: "Thanh toán một phần",
  Paid: "Đã thanh toán",
  Failed: "Thất bại",
  Refunded: "Đã hoàn tiền",
};

export function appointmentStatusLabel(status?: string | null): string {
  if (!status) return "—";
  return DASHBOARD_APPOINTMENT_STATUS_LABEL[status] ?? status;
}

export function workOrderStatusLabel(status?: string | null): string {
  if (!status) return "—";
  return DASHBOARD_WORK_ORDER_STATUS_LABEL[status] ?? status;
}

export function orderStatusLabel(status?: string | null): string {
  if (!status) return "—";
  return DASHBOARD_ORDER_STATUS_LABEL[status] ?? status;
}

export function paymentStatusLabel(status?: string | null): string {
  if (!status) return "—";
  return DASHBOARD_PAYMENT_STATUS_LABEL[status] ?? status;
}
