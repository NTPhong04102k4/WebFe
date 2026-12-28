import apiClient from "../api";
import { API } from "../api/endpoints";
import type { ChatArchiveKind, ChatArchiveSegment } from "./chatHistory";

const archiveUrl = (kind: ChatArchiveKind, id: number) => (kind === "Human" ? API.chat.archive(id) : API.ai.archive(id));
const segmentUrl = (kind: ChatArchiveKind, id: number, segmentId: string) =>
  kind === "Human" ? API.chat.archiveSegment(id, segmentId) : API.ai.archiveSegment(id, segmentId);

/** QĐ-47: đọc kho lạnh. Server kiểm quyền mỗi lần; nội dung đoạn là JSON nén gzip, trình duyệt tự giải. */
export const chatArchiveApi = {
  /** Các đoạn có tin cũ hơn beforeId, mới nhất trước. */
  segments: async (kind: ChatArchiveKind, conversationId: number, beforeId?: number | null, take = 5) => {
    const res = await apiClient.get<{ data?: ChatArchiveSegment[] }>(archiveUrl(kind, conversationId), {
      params: { beforeId: beforeId ?? undefined, take },
    });
    return res.data.data ?? [];
  },

  /** Tin trong một đoạn (cùng hình dạng với API đọc tin hiện có). */
  segmentMessages: async <T>(kind: ChatArchiveKind, conversationId: number, segmentId: string): Promise<T[]> => {
    const res = await apiClient.get<{ messages?: T[] }>(segmentUrl(kind, conversationId, segmentId));
    return res.data.messages ?? [];
  },
};
