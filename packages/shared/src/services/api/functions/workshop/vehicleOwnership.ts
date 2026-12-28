import type { OdometerOverrideReason, OwnershipSource } from "./workshop.types";

/** QĐ-09: 4 lý do được duyệt ODO thấp hơn số đã ghi (đã chốt 29/12/2026). Ghi chú luôn bắt buộc. */
export const ODOMETER_OVERRIDE_REASONS: ReadonlyArray<{ value: OdometerOverrideReason; label: string }> = [
  { value: "GaugeReplaced", label: "Thay đồng hồ/cụm táp-lô" },
  { value: "ControllerReset", label: "Thay/sửa bộ điều khiển lưu số km (ECU, BCM)" },
  { value: "EntryError", label: "Lần nhập trước bị sai" },
  { value: "Other", label: "Khác" },
];

/** Quản lý xưởng và Admin được duyệt ODO thấp hơn. */
export const ODOMETER_OVERRIDE_ROLES = ["WorkshopManager", "Admin", "SuperAdmin"] as const;

/** Cố vấn dịch vụ, Quản lý xưởng, Admin được chuyển chủ xe sau khi kiểm giấy tờ. */
export const OWNER_TRANSFER_ROLES = ["ServiceAdvisor", "WorkshopManager", "Admin", "SuperAdmin"] as const;

export const OWNERSHIP_SOURCE_LABELS: Record<OwnershipSource, string> = {
  NewSale: "Mua xe mới tại đại lý",
  UsedSale: "Mua xe cũ tại đại lý",
  CustomerBrought: "Khách tự mang tới",
};

export const ODOMETER_SOURCE_LABELS: Record<string, string> = {
  Registration: "Khai báo xe",
  MileageUpdate: "Cập nhật số km",
  WorkOrderIn: "Nhận xe vào xưởng",
  WorkOrderOut: "Trả xe",
  Inspection: "Kiểm định",
  OwnerTransfer: "Chuyển chủ",
  Backfill: "Dữ liệu cũ",
};

export function canOverrideOdometer(roles: readonly string[]): boolean {
  return roles.some((r) => (ODOMETER_OVERRIDE_ROLES as readonly string[]).includes(r));
}

export function canTransferOwner(roles: readonly string[]): boolean {
  return roles.some((r) => (OWNER_TRANSFER_ROLES as readonly string[]).includes(r));
}

/** Lỗi server cho biết ODO thấp hơn mốc và cần Quản lý xưởng duyệt. */
export function isOdometerBelowMax(error: unknown): boolean {
  const data = (error as { response?: { data?: { errorCode?: string } } })?.response?.data;
  return data?.errorCode === "OdometerBelowMax";
}
