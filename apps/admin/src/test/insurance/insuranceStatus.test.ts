import { describe, expect, it } from "vitest";
import { formatCurrency } from "@soldcars/shared/common/utils/formatCurrency";
import {
  canCustomerCancelClaim,
  canCustomerCancelPolicy,
  canFileClaim,
  claimOutcomeLabel,
  claimStaffActions,
  claimStatusLabel,
  packageTypeLabel,
  policyStaffActions,
  policyStatusLabel,
  pricingDescription,
} from "@soldcars/shared/common/utils/insuranceStatus";

describe("policyStatusLabel", () => {
  it("Requested", () => expect(policyStatusLabel("Requested")).toBe("Chờ xử lý"));
  it("AwaitingPayment", () => expect(policyStatusLabel("AwaitingPayment")).toBe("Chờ thanh toán cho hãng"));
  it("Active", () => expect(policyStatusLabel("Active")).toBe("Đang hiệu lực"));
  it("Expired", () => expect(policyStatusLabel("Expired")).toBe("Hết hạn"));
  it("Cancelled", () => expect(policyStatusLabel("Cancelled")).toBe("Đã huỷ"));
  it("Rejected", () => expect(policyStatusLabel("Rejected")).toBe("Hãng từ chối"));
  it("unknown", () => expect(policyStatusLabel("Claimed")).toBe("Không xác định"));
});

describe("claimStatusLabel", () => {
  it("Submitted", () => expect(claimStatusLabel("Submitted")).toBe("Đã gửi"));
  it("ForwardedToInsurer", () => expect(claimStatusLabel("ForwardedToInsurer")).toBe("Đã chuyển hãng"));
  it("InsurerProcessing", () => expect(claimStatusLabel("InsurerProcessing")).toBe("Hãng đang xử lý"));
  it("Closed", () => expect(claimStatusLabel("Closed")).toBe("Đã đóng"));
  it("Cancelled", () => expect(claimStatusLabel("Cancelled")).toBe("Đã huỷ"));
  it("legacy Approved is unknown", () => expect(claimStatusLabel("Approved")).toBe("Không xác định"));
});

describe("claimOutcomeLabel", () => {
  it("Approved", () => expect(claimOutcomeLabel("Approved")).toBe("Hãng chấp thuận"));
  it("PartiallyApproved", () => expect(claimOutcomeLabel("PartiallyApproved")).toBe("Chấp thuận một phần"));
  it("Rejected", () => expect(claimOutcomeLabel("Rejected")).toBe("Hãng từ chối"));
  it("none", () => expect(claimOutcomeLabel(null)).toBe(""));
});

describe("packageTypeLabel", () => {
  it("TNDS", () => expect(packageTypeLabel("TNDS")).toBe("TNDS bắt buộc"));
  it("ThanVo", () => expect(packageTypeLabel("ThanVo")).toBe("Vật chất thân vỏ"));
  it("TaiNan", () => expect(packageTypeLabel("TaiNan")).toBe("Tai nạn người ngồi trên xe"));
  it("ToanDien", () => expect(packageTypeLabel("ToanDien")).toBe("Toàn diện"));
  it("unknown passes through", () => expect(packageTypeLabel("Khac")).toBe("Khac"));
  it("null", () => expect(packageTypeLabel(null)).toBe(""));
});

describe("pricingDescription", () => {
  it("fixed price per term", () => {
    expect(pricingDescription({ pricingMethod: "Fixed", basePremium: 480700, duration_months: 12 })).toBe(
      `${formatCurrency(480700)} / 12 tháng`
    );
  });
  it("rate with minimum", () => {
    expect(
      pricingDescription({ pricingMethod: "Rate", basePremium: 0, premiumRatePct: 1.4, minPremium: 5000000, duration_months: 12 })
    ).toBe(`1,4% giá trị xe, tối thiểu ${formatCurrency(5000000)}`);
  });
  it("rate without minimum", () => {
    expect(pricingDescription({ pricingMethod: "Rate", basePremium: 0, premiumRatePct: 1.25, minPremium: null, duration_months: 12 })).toBe(
      "1,25% giá trị xe"
    );
  });
  it("whole-number rate has no decimals", () => {
    expect(pricingDescription({ pricingMethod: "Rate", basePremium: 0, premiumRatePct: 2, duration_months: 12 })).toBe("2% giá trị xe");
  });
});

describe("policyStaffActions", () => {
  it("requested", () => expect(policyStaffActions("Requested", "None")).toEqual(["paymentLink", "issue", "reject", "cancel"]));
  it("awaiting payment", () => expect(policyStaffActions("AwaitingPayment", null)).toEqual(["paymentLink", "issue", "reject", "cancel"]));
  it("active with pending commission", () => expect(policyStaffActions("Active", "Pending")).toEqual(["cancel", "commissionReceived"]));
  it("active with received commission", () => expect(policyStaffActions("Active", "Received")).toEqual(["cancel"]));
  it("cancelled", () => expect(policyStaffActions("Cancelled", "None")).toEqual([]));
  it("rejected", () => expect(policyStaffActions("Rejected", null)).toEqual([]));
});

describe("customer permissions", () => {
  it("can cancel requested policy", () => expect(canCustomerCancelPolicy("Requested")).toBe(true));
  it("can cancel awaiting-payment policy", () => expect(canCustomerCancelPolicy("AwaitingPayment")).toBe(true));
  it("cannot cancel active policy", () => expect(canCustomerCancelPolicy("Active")).toBe(false));
  it("can cancel submitted claim", () => expect(canCustomerCancelClaim("Submitted")).toBe(true));
  it("cannot cancel forwarded claim", () => expect(canCustomerCancelClaim("ForwardedToInsurer")).toBe(false));
  it("can file claim on active policy", () => expect(canFileClaim("Active")).toBe(true));
  it("cannot file claim on expired policy", () => expect(canFileClaim("Expired")).toBe(false));
  it("cannot file claim on requested policy", () => expect(canFileClaim("Requested")).toBe(false));
});

describe("claimStaffActions", () => {
  it("submitted", () => expect(claimStaffActions("Submitted")).toEqual(["forward"]));
  it("forwarded", () => expect(claimStaffActions("ForwardedToInsurer")).toEqual(["progress"]));
  it("processing", () => expect(claimStaffActions("InsurerProcessing")).toEqual(["progress"]));
  it("closed", () => expect(claimStaffActions("Closed")).toEqual([]));
  it("cancelled", () => expect(claimStaffActions("Cancelled")).toEqual([]));
});
