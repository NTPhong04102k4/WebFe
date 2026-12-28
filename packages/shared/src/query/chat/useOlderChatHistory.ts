import { useCallback, useEffect, useRef, useState } from "react";

import { chatArchiveApi } from "@soldcars/shared/services/chatArchive/chatArchive.api";
import { deleteOtherChatCaches, readCachedSegment, writeCachedSegment } from "@soldcars/shared/services/chatArchive/chatArchiveCache";
import {
  mergeMessagesById,
  oldestMessageId,
  segmentCacheKey,
  type ChatArchiveKind,
} from "@soldcars/shared/services/chatArchive/chatHistory";

export interface OlderPage<T> {
  messages: T[];
  nextBeforeId?: number | null;
}

/**
 * QĐ-47: tin cũ hơn trang mới nhất, tải dần khi người dùng cuộn lên — không tải hết một lần.
 * Thứ tự: DB theo con trỏ (nextBeforeId) → hết DB thì kho lạnh theo từng đoạn, mới nhất trước.
 * Trang mới nhất vẫn do query/SignalR hiện có quản lý; màn hình gộp hai phần bằng mergeMessagesById.
 *
 * @param newestNextBeforeId con trỏ của trang mới nhất (null = DB không còn tin cũ hơn)
 * @param cacheUserId id người dùng khi được phép cache (khách đã đồng ý); nhân viên truyền null
 */
export function useOlderChatHistory<T>(options: {
  kind: ChatArchiveKind;
  conversationId: number | null;
  getId: (m: T) => number;
  newestMessages: ReadonlyArray<T>;
  newestNextBeforeId: number | null | undefined;
  hasArchive: boolean;
  fetchDbPage: (beforeId: number) => Promise<OlderPage<T>>;
  cacheUserId: string | number | null;
  /** Chuẩn hoá tin trong đoạn lưu trữ về kiểu dùng ở màn hình (đoạn lưu đúng hình dạng API của server). */
  normalizeArchived?: (raw: Record<string, unknown>) => T;
}) {
  const { kind, conversationId, getId, newestMessages, newestNextBeforeId, hasArchive, fetchDbPage, cacheUserId, normalizeArchived } = options;
  const [older, setOlder] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [dbCursor, setDbCursor] = useState<number | null | undefined>(undefined);
  const [archiveDone, setArchiveDone] = useState(false);
  const generation = useRef(0);

  // C1: phiên trước hết hạn mà không đăng xuất thì cache của người khác có thể còn trên máy — xoá trước khi dùng
  useEffect(() => {
    if (cacheUserId != null) void deleteOtherChatCaches(cacheUserId).catch(() => undefined);
  }, [cacheUserId]);

  // Đổi cuộc trò chuyện: bỏ hết phần đã tải (không để tin của cuộc này lọt sang cuộc khác — C3)
  useEffect(() => {
    generation.current += 1;
    setOlder([]);
    setDbCursor(undefined);
    setArchiveDone(false);
    setLoading(false);
  }, [kind, conversationId]);

  const cursor = dbCursor === undefined ? newestNextBeforeId ?? null : dbCursor;
  const hasMore = cursor != null || (hasArchive && !archiveDone);

  const loadOlder = useCallback(async () => {
    if (conversationId == null || loading || !hasMore) return;
    const gen = generation.current;
    setLoading(true);
    try {
      if (cursor != null) {
        const page = await fetchDbPage(cursor);
        if (gen !== generation.current) return;
        setOlder((prev) => mergeMessagesById(getId, prev, page.messages));
        setDbCursor(page.nextBeforeId ?? null);
        return;
      }
      // Hết DB: hỏi server danh sách đoạn được phép (C2) cũ hơn tin cũ nhất đang có (T2)
      const oldest = oldestMessageId(getId, [...older, ...newestMessages]);
      const segments = await chatArchiveApi.segments(kind, conversationId, oldest, 1);
      if (gen !== generation.current) return;
      if (segments.length === 0) {
        setArchiveDone(true);
        return;
      }
      const segment = segments[0];
      const key = segmentCacheKey(kind, conversationId, segment);
      let messages = cacheUserId != null ? await readCachedSegment<T>(cacheUserId, key) : null;
      if (!messages) {
        const raw = await chatArchiveApi.segmentMessages<Record<string, unknown>>(kind, conversationId, segment.segmentID);
        messages = normalizeArchived ? raw.map(normalizeArchived) : (raw as unknown as T[]);
        if (cacheUserId != null) void writeCachedSegment(cacheUserId, key, messages);
      }
      if (gen !== generation.current) return;
      setOlder((prev) => mergeMessagesById(getId, prev, messages!));
    } finally {
      if (gen === generation.current) setLoading(false);
    }
  }, [conversationId, loading, hasMore, cursor, fetchDbPage, getId, older, newestMessages, kind, cacheUserId, normalizeArchived]);

  return { older, loadOlder, loadingOlder: loading, hasMoreOlder: hasMore };
}
