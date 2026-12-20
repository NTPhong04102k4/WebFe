import { describe, expect, it } from "vitest";
import { getCarUnavailableLabel, getCompareAtPrice, isCarPurchasable } from "@/lib/carStatus";

describe("isCarPurchasable", () => {
  it("allows AVAILABLE", () => {
    expect(isCarPurchasable("AVAILABLE")).toBe(true);
  });
  it("is case-insensitive", () => {
    expect(isCarPurchasable("available")).toBe(true);
  });
  it("blocks RESERVED", () => {
    expect(isCarPurchasable("RESERVED")).toBe(false);
  });
  it("blocks SOLD", () => {
    expect(isCarPurchasable("SOLD")).toBe(false);
  });
  it("blocks MAINTENANCE", () => {
    expect(isCarPurchasable("MAINTENANCE")).toBe(false);
  });
  it("blocks INCOMING", () => {
    expect(isCarPurchasable("INCOMING")).toBe(false);
  });
  it("blocks INACTIVE", () => {
    expect(isCarPurchasable("INACTIVE")).toBe(false);
  });
  it("blocks null", () => {
    expect(isCarPurchasable(null)).toBe(false);
  });
  it("blocks undefined", () => {
    expect(isCarPurchasable(undefined)).toBe(false);
  });
});

describe("getCarUnavailableLabel", () => {
  it("AVAILABLE has no label", () => {
    expect(getCarUnavailableLabel("AVAILABLE")).toBeNull();
  });
  it("RESERVED", () => {
    expect(getCarUnavailableLabel("RESERVED")).toBe("Đã đặt cọc");
  });
  it("SOLD", () => {
    expect(getCarUnavailableLabel("SOLD")).toBe("Đã bán");
  });
  it("MAINTENANCE", () => {
    expect(getCarUnavailableLabel("MAINTENANCE")).toBe("Đang bảo dưỡng");
  });
  it("INCOMING", () => {
    expect(getCarUnavailableLabel("INCOMING")).toBe("Sắp về");
  });
  it("INACTIVE", () => {
    expect(getCarUnavailableLabel("INACTIVE")).toBe("Ngừng kinh doanh");
  });
  it("unknown status", () => {
    expect(getCarUnavailableLabel("WHATEVER")).toBe("Tạm ngừng bán");
  });
  it("empty status", () => {
    expect(getCarUnavailableLabel("")).toBe("Tạm ngừng bán");
  });
});

describe("getCompareAtPrice", () => {
  it("returns list price when sale price is lower", () => {
    expect(getCompareAtPrice({ price: 900_000_000, salePrice: 850_000_000 })).toBe(900_000_000);
  });
  it("returns null when sale price equals list price", () => {
    expect(getCompareAtPrice({ price: 900_000_000, salePrice: 900_000_000 })).toBeNull();
  });
  it("returns null when sale price is higher", () => {
    expect(getCompareAtPrice({ price: 800_000_000, salePrice: 900_000_000 })).toBeNull();
  });
  it("returns null without sale price", () => {
    expect(getCompareAtPrice({ price: 900_000_000, salePrice: null })).toBeNull();
  });
  it("returns null without list price", () => {
    expect(getCompareAtPrice({ price: null, salePrice: 850_000_000 })).toBeNull();
  });
  it("returns null for zero sale price", () => {
    expect(getCompareAtPrice({ price: 900_000_000, salePrice: 0 })).toBeNull();
  });
  it("ignores importPrice entirely", () => {
    const car = { price: 900_000_000, salePrice: 900_000_000, importPrice: 1_000_000_000 };
    expect(getCompareAtPrice(car)).toBeNull();
  });
});
