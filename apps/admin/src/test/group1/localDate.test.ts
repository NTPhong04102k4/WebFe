import { describe, expect, it } from "vitest";
import {
  addDaysLocal,
  dateOnlyFromApi,
  monthRangeLocal,
  toLocalDateString,
} from "@soldcars/shared/common/utils/localDate";

describe("toLocalDateString", () => {
  it("uses the local calendar day just after local midnight", () => {
    expect(toLocalDateString(new Date(2026, 11, 1, 0, 30))).toBe("2026-12-01");
  });
  it("uses the local calendar day late in the evening", () => {
    expect(toLocalDateString(new Date(2026, 11, 21, 23, 59))).toBe("2026-12-21");
  });
  it("pads month and day with zeros", () => {
    expect(toLocalDateString(new Date(2026, 0, 5, 12))).toBe("2026-01-05");
  });
});

describe("monthRangeLocal", () => {
  it("December 2026", () => {
    expect(monthRangeLocal(new Date(2026, 11, 21, 8))).toEqual({ from: "2026-12-01", to: "2026-12-31" });
  });
  it("February in a leap year", () => {
    expect(monthRangeLocal(new Date(2028, 1, 10))).toEqual({ from: "2028-02-01", to: "2028-02-29" });
  });
  it("first day of the month at local midnight", () => {
    expect(monthRangeLocal(new Date(2026, 10, 1, 0, 0))).toEqual({ from: "2026-11-01", to: "2026-11-30" });
  });
});

describe("addDaysLocal", () => {
  it("adds one day", () => {
    expect(toLocalDateString(addDaysLocal(new Date(2026, 11, 21, 8), 1))).toBe("2026-12-22");
  });
  it("crosses a year boundary", () => {
    expect(toLocalDateString(addDaysLocal(new Date(2026, 11, 21, 8), 365))).toBe("2027-12-21");
  });
  it("does not mutate the input", () => {
    const d = new Date(2026, 11, 21, 8);
    addDaysLocal(d, 10);
    expect(toLocalDateString(d)).toBe("2026-12-21");
  });
});

describe("dateOnlyFromApi", () => {
  it("datetime without zone", () => expect(dateOnlyFromApi("1990-05-10T00:00:00")).toBe("1990-05-10"));
  it("plain date", () => expect(dateOnlyFromApi("1990-05-10")).toBe("1990-05-10"));
  it("UTC datetime", () => expect(dateOnlyFromApi("1990-05-10T00:00:00Z")).toBe("1990-05-10"));
  it("null", () => expect(dateOnlyFromApi(null)).toBe(""));
  it("undefined", () => expect(dateOnlyFromApi(undefined)).toBe(""));
  it("empty", () => expect(dateOnlyFromApi("")).toBe(""));
  it("garbage", () => expect(dateOnlyFromApi("10/05/1990")).toBe(""));
});
