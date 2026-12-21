import { describe, expect, it } from "vitest";
import {
  computeRankProgressPercent,
  formatLoyaltyDate,
  formatSignedPoints,
  getLoyaltySourceLabel,
  getRankVisual,
} from "../../views/account/loyalty/loyaltyHelpers";

describe("loyaltyHelpers", () => {
  it("returns correct rank visual and falls back to Dong", () => {
    expect(getRankVisual("BachKim").label).toBe("Bạch Kim");
    expect(getRankVisual("Vang").label).toBe("Vàng");
    expect(getRankVisual("Unknown").label).toBe("Đồng");
    expect(getRankVisual(null).label).toBe("Đồng");
  });

  it("maps known loyalty source types to Vietnamese labels", () => {
    expect(getLoyaltySourceLabel("CarPurchase")).toBe("Mua xe");
    expect(getLoyaltySourceLabel("Service")).toBe("Dịch vụ xưởng");
    expect(getLoyaltySourceLabel("PremiumPlan")).toBe("Gói thành viên Premium");
    expect(getLoyaltySourceLabel("CustomSource")).toBe("CustomSource");
    expect(getLoyaltySourceLabel("")).toBe("Giao dịch điểm");
  });

  it("computes progress percent accurately across ranks", () => {
    expect(
      computeRankProgressPercent({ rank: "Dong", rankPoints: 75, pointsToNextRank: 75 })
    ).toBe(50);
    expect(
      computeRankProgressPercent({ rank: "Bac", rankPoints: 325, pointsToNextRank: 175 })
    ).toBe(50);
    expect(
      computeRankProgressPercent({ rank: "BachKim", rankPoints: 2000, pointsToNextRank: null })
    ).toBe(100);
  });

  it("formats signed point deltas and dates safely", () => {
    expect(formatSignedPoints(20)).toBe("+20");
    expect(formatSignedPoints(-150)).toBe("-150");
    expect(formatSignedPoints(0)).toBe("0");
    expect(formatLoyaltyDate(null)).toBe("—");
    expect(formatLoyaltyDate("invalid-date")).toBe("—");
    expect(formatLoyaltyDate("2026-12-20T09:30:00Z")).toMatch(/2026/);
  });
});
