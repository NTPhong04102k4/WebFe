import { describe, expect, it } from "vitest";
import { workOrderBill } from "@soldcars/shared/common/utils/workOrderBill";

describe("workOrderBill", () => {
  it("separates the member discount from the one typed by staff", () => {
    const bill = workOrderBill({
      totalAmount: 1_100_000,
      discountAmount: 80_000,
      memberDiscountAmount: 50_000,
      memberDiscountPercent: 5,
      memberDiscountSource: "Premium",
    });

    expect(bill).toEqual({
      memberDiscount: 50_000,
      memberDiscountLabel: "Ưu đãi gói Premium (5% tiền dịch vụ)",
      otherDiscount: 30_000,
      netTotal: 1_020_000,
    });
  });

  it("names the member rank when the discount comes from it", () => {
    const bill = workOrderBill({
      totalAmount: 1_100_000,
      discountAmount: 20_000,
      memberDiscountAmount: 20_000,
      memberDiscountPercent: 2,
      memberDiscountSource: "Rank",
    });

    expect(bill.memberDiscountLabel).toBe("Ưu đãi hạng thành viên (2% tiền dịch vụ)");
  });
});
