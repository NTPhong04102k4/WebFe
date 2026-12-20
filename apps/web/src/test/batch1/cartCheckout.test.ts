import { describe, expect, it } from "vitest";
import { formatCurrency } from "@soldcars/shared/common/utils/formatCurrency";
import {
  clampPage,
  filterCheckoutItems,
  itemKey,
  resolveInstallment,
  validateDownPayment,
  type CheckoutItem,
} from "@/views/customer/Cart/cartCheckout";

const car1: CheckoutItem = { type: "car", id: 1, price: 500_000_000, quantity: 1, isAvailable: true };
const car2: CheckoutItem = { type: "car", id: 2, price: 700_000_000, quantity: 1, isAvailable: false };
const acc1: CheckoutItem = { type: "accessory", id: 1, price: 2_000_000, quantity: 2 };

describe("itemKey", () => {
  it("car key", () => expect(itemKey(car1)).toBe("car-1"));
  it("accessory key", () => expect(itemKey(acc1)).toBe("accessory-1"));
});

describe("filterCheckoutItems", () => {
  it("keeps only selected items", () => {
    expect(filterCheckoutItems([car1, acc1], new Set(["accessory-1"]))).toEqual([acc1]);
  });
  it("drops selected items that became unavailable", () => {
    expect(filterCheckoutItems([car1, car2, acc1], new Set(["car-1", "car-2", "accessory-1"]))).toEqual([car1, acc1]);
  });
  it("ignores stale keys for removed items", () => {
    expect(filterCheckoutItems([car1], new Set(["car-1", "car-99"]))).toEqual([car1]);
  });
  it("same id but different type does not collide", () => {
    expect(filterCheckoutItems([car1, acc1], new Set(["car-1"]))).toEqual([car1]);
  });
  it("empty selection", () => {
    expect(filterCheckoutItems([car1, acc1], new Set())).toEqual([]);
  });
});

describe("clampPage (cart)", () => {
  it("after removing the last item of the last page", () => expect(clampPage(3, 2)).toBe(2));
  it("empty cart", () => expect(clampPage(2, 0)).toBe(1));
  it("inside range", () => expect(clampPage(1, 2)).toBe(1));
});

describe("resolveInstallment", () => {
  it("all conditions met", () => {
    expect(resolveInstallment({ isInstallment: true, hasCarInSelection: true, paymentMethod: "BANK_TRANSFER" })).toBe(true);
  });
  it("no car selected", () => {
    expect(resolveInstallment({ isInstallment: true, hasCarInSelection: false, paymentMethod: "BANK_TRANSFER" })).toBe(false);
  });
  it("cash payment", () => {
    expect(resolveInstallment({ isInstallment: true, hasCarInSelection: true, paymentMethod: "CASH" })).toBe(false);
  });
  it("toggle off", () => {
    expect(resolveInstallment({ isInstallment: false, hasCarInSelection: true, paymentMethod: "BANK_TRANSFER" })).toBe(false);
  });
});

describe("validateDownPayment", () => {
  it("missing down payment", () => {
    expect(validateDownPayment({ downPayment: 0, minDownPayment: 100_000_000, carTotal: 500_000_000 })).toBe(
      "Vui lòng nhập số tiền đặt cọc."
    );
  });
  it("below minimum uses formatted currency", () => {
    expect(validateDownPayment({ downPayment: 50_000_000, minDownPayment: 100_000_000, carTotal: 500_000_000 })).toBe(
      `Tiền đặt cọc tối thiểu ${formatCurrency(100_000_000)}.`
    );
  });
  it("equal to car total is rejected", () => {
    expect(validateDownPayment({ downPayment: 500_000_000, minDownPayment: 100_000_000, carTotal: 500_000_000 })).toBe(
      "Tiền đặt cọc phải nhỏ hơn tổng giá xe."
    );
  });
  it("above car total is rejected", () => {
    expect(validateDownPayment({ downPayment: 600_000_000, minDownPayment: null, carTotal: 500_000_000 })).toBe(
      "Tiền đặt cọc phải nhỏ hơn tổng giá xe."
    );
  });
  it("valid amount", () => {
    expect(validateDownPayment({ downPayment: 150_000_000, minDownPayment: 100_000_000, carTotal: 500_000_000 })).toBeNull();
  });
  it("valid without a minimum", () => {
    expect(validateDownPayment({ downPayment: 150_000_000, minDownPayment: null, carTotal: 500_000_000 })).toBeNull();
  });
});
