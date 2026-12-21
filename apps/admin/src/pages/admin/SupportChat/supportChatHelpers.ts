import type { ConversationViewModel, StaffView } from "@soldcars/shared/services/api/functions/chat/chat.api";

export const getCustomerDisplayName = (item?: ConversationViewModel | null): string => {
  if (!item) return "Khách ẩn danh";
  return (item as any).customerName || (item as any).customerUsername || "Khách ẩn danh";
};

export const VIEW_TABS: { key: StaffView; label: string }[] = [
  { key: "all",        label: "Tất cả" },
  { key: "open",       label: "Đang mở" },
  { key: "active",     label: "Đang xử lý" },
  { key: "closed",     label: "Đã đóng" },
  { key: "unassigned", label: "Hộp chung" },
  { key: "pending",    label: "Chờ tiếp nhận" },
  { key: "mine",       label: "Tôi phụ trách" },
];

export function findMatchingMessageIds(
  messages: { messageID: number; content?: string | null }[],
  query: string
): number[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return [];
  return messages
    .filter((m) => typeof m.content === "string" && m.content.toLowerCase().includes(normalized))
    .map((m) => m.messageID);
}

export function sameIds(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== b[i]) return false;
  }
  return true;
}
