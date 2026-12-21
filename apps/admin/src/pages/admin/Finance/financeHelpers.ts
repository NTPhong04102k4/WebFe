import { monthRangeLocal, toLocalDateString } from "@soldcars/shared/common/utils/localDate";

export const fmt = (v: number | null | undefined) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(v ?? 0);

export function toISO(d: Date) {
  return toLocalDateString(d);
}

export function getCurrentMonthRange(now: Date = new Date()) {
  return monthRangeLocal(now);
}

export const PAYROLL_STATUS_LABELS: Record<string, string> = {
  Draft: "Nháp",
  Approved: "Đã duyệt",
  Paid: "Đã trả",
};

export function payrollStatusLabel(status: string | null | undefined): string {
  if (!status) return "—";
  return PAYROLL_STATUS_LABELS[status] ?? status;
}

export function groupByFromRange(from: string, to: string): "Day" | "Month" {
  const days = (new Date(to).getTime() - new Date(from).getTime()) / 86400_000;
  return days <= 31 ? "Day" : "Month";
}

export function fmtPeriodLabel(label: string): string {
  if (/^\d{4}-\d{2}$/.test(label)) {
    const [y, m] = label.split("-");
    return `Tháng ${m}/${y}`;
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(label)) {
    const [y, m, d] = label.split("-");
    return `${d}/${m}/${y}`;
  }
  return label;
}
