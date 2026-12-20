import { describe, expect, it } from "vitest";
import {
  clampPage,
  computeTotalPages,
  parsePriceInput,
  resolveEffectivePageSize,
  validatePriceRange,
} from "@/views/customer/Cars/carPaging";

describe("parsePriceInput", () => {
  it("plain digits", () => expect(parsePriceInput("100000000")).toBe(100_000_000));
  it("dot thousands separators", () => expect(parsePriceInput("1.000.000")).toBe(1_000_000));
  it("comma separators and currency suffix", () => expect(parsePriceInput("1,000,000 đ")).toBe(1_000_000));
  it("₫ symbol and spaces", () => expect(parsePriceInput(" 2 500 000₫ ")).toBe(2_500_000));
  it("zero", () => expect(parsePriceInput("0")).toBe(0));
  it("empty", () => expect(parsePriceInput("")).toBeUndefined());
  it("whitespace only", () => expect(parsePriceInput("   ")).toBeUndefined());
  it("negative", () => expect(parsePriceInput("-5")).toBeUndefined());
  it("letters", () => expect(parsePriceInput("abc")).toBeUndefined());
  it("scientific notation", () => expect(parsePriceInput("1e9")).toBeUndefined());
});

describe("validatePriceRange", () => {
  it("from greater than to", () => {
    expect(validatePriceRange(200, 100)).toBe("Giá từ phải nhỏ hơn hoặc bằng giá đến.");
  });
  it("equal bounds are fine", () => expect(validatePriceRange(100, 100)).toBeNull());
  it("ascending bounds are fine", () => expect(validatePriceRange(100, 200)).toBeNull());
  it("only from", () => expect(validatePriceRange(100, undefined)).toBeNull());
  it("only to", () => expect(validatePriceRange(undefined, 100)).toBeNull());
  it("none", () => expect(validatePriceRange(undefined, undefined)).toBeNull());
});

describe("resolveEffectivePageSize", () => {
  it("detects server cap on page 1", () => {
    expect(resolveEffectivePageSize({ requestedPageSize: 12, returnedCount: 10, total: 100, page: 1 })).toBe(10);
  });
  it("detects server cap on a middle page", () => {
    expect(resolveEffectivePageSize({ requestedPageSize: 12, returnedCount: 10, total: 100, page: 3 })).toBe(10);
  });
  it("full page means no cap", () => {
    expect(resolveEffectivePageSize({ requestedPageSize: 12, returnedCount: 12, total: 100, page: 1 })).toBe(12);
  });
  it("short last page is not a cap", () => {
    expect(resolveEffectivePageSize({ requestedPageSize: 12, returnedCount: 4, total: 28, page: 3 })).toBe(12);
  });
  it("whole result fits in one short page", () => {
    expect(resolveEffectivePageSize({ requestedPageSize: 12, returnedCount: 7, total: 7, page: 1 })).toBe(12);
  });
  it("empty result", () => {
    expect(resolveEffectivePageSize({ requestedPageSize: 12, returnedCount: 0, total: 0, page: 1 })).toBe(12);
  });
});

describe("computeTotalPages", () => {
  it("100 cars at 10 per page", () => expect(computeTotalPages(100, 10)).toBe(10));
  it("rounds up", () => expect(computeTotalPages(101, 10)).toBe(11));
  it("zero total gives one page", () => expect(computeTotalPages(0, 12)).toBe(1));
  it("invalid page size gives one page", () => expect(computeTotalPages(50, 0)).toBe(1));
});

describe("clampPage (cars)", () => {
  it("above range", () => expect(clampPage(99, 5)).toBe(5));
  it("below range", () => expect(clampPage(0, 5)).toBe(1));
  it("inside range", () => expect(clampPage(3, 5)).toBe(3));
  it("NaN", () => expect(clampPage(Number.NaN, 5)).toBe(1));
});
