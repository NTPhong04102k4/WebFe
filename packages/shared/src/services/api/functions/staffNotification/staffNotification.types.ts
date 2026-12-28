/** Chuông thông báo nhân viên (QĐ-45). */
export type StaffNotificationCategory = "Workshop" | "Refund" | "Order";

export const STAFF_NOTIFICATION_CATEGORIES: { value: StaffNotificationCategory; label: string }[] = [
  { value: "Workshop", label: "Xưởng" },
  { value: "Refund", label: "Hoàn cọc" },
  { value: "Order", label: "Đơn hàng" },
];

export interface StaffNotificationViewModel {
  notificationID: number;
  category: StaffNotificationCategory;
  type: string;
  title: string;
  body?: string | null;
  link?: string | null;
  createdAt: string;
  readAt?: string | null;
  /** Đã có người khác xử lý (việc chung của nhóm). */
  resolvedAt?: string | null;
  resolvedByName?: string | null;
}

export interface StaffNotificationCounts {
  total: number;
  byCategory: Record<StaffNotificationCategory, number>;
}

/** Sự kiện SignalR "StaffNotification". */
export interface StaffNotificationPush {
  notificationID: number;
  category: StaffNotificationCategory;
  type: string;
  title: string;
  body?: string | null;
  link?: string | null;
  createdAt: string;
}
