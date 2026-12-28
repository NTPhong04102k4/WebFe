/**
 * QĐ-47: lịch sử chat tải dần (DB theo con trỏ → kho lạnh theo đoạn). Hàm thuần, không phụ thuộc React.
 * Phân tích trùng chéo: docs/design/CHAT_ARCHIVE_DESIGN.md (Web) §5.
 */

export type ChatArchiveKind = "Human" | "Bot";

/** Một đoạn trong kho lạnh (server trả, đã kiểm quyền). */
export interface ChatArchiveSegment {
  segmentID: string;
  firstMessageID: number;
  lastMessageID: number;
  firstSentAt: string;
  lastSentAt: string;
  messageCount: number;
  checksum: string;
  version: number;
}

/**
 * T1/T2: gộp tin theo messageID (không nối mảng mù) rồi sắp tăng dần. Cùng id thì bản đến sau thắng
 * (bản trong DB mới hơn bản cache).
 */
export function mergeMessagesById<T>(getId: (m: T) => number, ...lists: ReadonlyArray<ReadonlyArray<T>>): T[] {
  const byId = new Map<number, T>();
  for (const list of lists) for (const m of list) byId.set(getId(m), m);
  return [...byId.values()].sort((a, b) => getId(a) - getId(b));
}

export function oldestMessageId<T>(getId: (m: T) => number, messages: ReadonlyArray<T>): number | null {
  let min: number | null = null;
  for (const m of messages) {
    const id = getId(m);
    if (min === null || id < min) min = id;
  }
  return min;
}

/** C3: khoá cache gồm loại, cuộc trò chuyện, đoạn và checksum — đổi checksum là khoá khác (T4/C5). */
export function segmentCacheKey(kind: ChatArchiveKind, conversationId: number, segment: Pick<ChatArchiveSegment, "segmentID" | "checksum">): string {
  return `${kind}:${conversationId}:${segment.segmentID}:${segment.checksum}`;
}

/** Cache trên máy giữ tối đa 30 ngày. */
export const CHAT_CACHE_TTL_MS = 30 * 24 * 3600 * 1000;

export function isCacheEntryFresh(savedAt: number, now: number): boolean {
  return now - savedAt < CHAT_CACHE_TTL_MS;
}
