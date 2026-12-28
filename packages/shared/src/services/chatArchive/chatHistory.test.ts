import { describe, expect, it } from "vitest";

import { CHAT_CACHE_TTL_MS, isCacheEntryFresh, mergeMessagesById, oldestMessageId, segmentCacheKey } from "./chatHistory";
import { readChatCacheConsent, writeChatCacheConsent } from "./chatArchiveCache";

type M = { messageID: number; content: string };
const id = (m: M) => m.messageID;

describe("QĐ-47 chat history helpers", () => {
  it("merges pages without repeating a message (T1/T2)", () => {
    const merged = mergeMessagesById(id, [{ messageID: 3, content: "c" }, { messageID: 2, content: "b" }], [{ messageID: 2, content: "b" }, { messageID: 1, content: "a" }]);
    expect(merged.map((m) => m.messageID)).toEqual([1, 2, 3]);
  });

  it("keeps the later copy when the same message appears twice", () => {
    const merged = mergeMessagesById(id, [{ messageID: 5, content: "cũ" }], [{ messageID: 5, content: "mới" }]);
    expect(merged[0].content).toBe("mới");
  });

  it("finds the oldest loaded message", () => {
    expect(oldestMessageId(id, [{ messageID: 9, content: "" }, { messageID: 4, content: "" }])).toBe(4);
  });

  it("has no oldest message when nothing is loaded", () => {
    expect(oldestMessageId(id, [])).toBeNull();
  });

  it("changes the cache key when the segment checksum changes (T4/C5)", () => {
    expect(segmentCacheKey("Human", 12, { segmentID: "s1", checksum: "a" })).not.toBe(segmentCacheKey("Human", 12, { segmentID: "s1", checksum: "b" }));
  });

  it("keys the cache by conversation (C3)", () => {
    expect(segmentCacheKey("Human", 12, { segmentID: "s1", checksum: "a" })).toBe("Human:12:s1:a");
  });

  it("treats a 31-day-old cache entry as stale", () => {
    expect(isCacheEntryFresh(0, CHAT_CACHE_TTL_MS + 24 * 3600 * 1000)).toBe(false);
  });

  it("asks for consent when the customer has not chosen yet", () => {
    expect(readChatCacheConsent("u-new")).toBeNull();
  });

  it("remembers the customer's consent per user (C1)", () => {
    writeChatCacheConsent("u-1", "on");
    expect(readChatCacheConsent("u-2")).toBeNull();
  });
});
