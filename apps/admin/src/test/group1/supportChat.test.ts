import { describe, expect, it } from "vitest";
import { findMatchingMessageIds, sameIds } from "@/pages/admin/SupportChat/supportChatHelpers";

const messages = [
  { messageID: 1, content: "Xin chào, tôi muốn hỏi giá xe" },
  { messageID: 2, content: null },
  { messageID: 3, content: "GIÁ lăn bánh bao nhiêu?" },
  { messageID: 4, content: "Cảm ơn" },
];

describe("findMatchingMessageIds", () => {
  it("empty query returns no matches", () => {
    expect(findMatchingMessageIds(messages, "")).toEqual([]);
  });
  it("whitespace query returns no matches", () => {
    expect(findMatchingMessageIds(messages, "   ")).toEqual([]);
  });
  it("matches case-insensitively in order", () => {
    expect(findMatchingMessageIds(messages, "giá")).toEqual([1, 3]);
  });
  it("ignores messages without content", () => {
    expect(findMatchingMessageIds(messages, "cảm")).toEqual([4]);
  });
  it("no messages", () => {
    expect(findMatchingMessageIds([], "giá")).toEqual([]);
  });
});

describe("sameIds", () => {
  it("two empty lists are the same", () => expect(sameIds([], [])).toBe(true));
  it("same ids in order", () => expect(sameIds([1, 3], [1, 3])).toBe(true));
  it("different order", () => expect(sameIds([1, 3], [3, 1])).toBe(false));
  it("different length", () => expect(sameIds([1], [1, 3])).toBe(false));
});
