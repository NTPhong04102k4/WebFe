import { describe, expect, it } from "vitest";
import {
  validateClaimProgress,
  validateInsurancePackageForm,
  validateIssueForm,
  validatePaymentLink,
  validateReason,
} from "@/common/validation/adminForms";

const base = { companyID: 1, packageCode: "THANVO1", packageName: "Thân vỏ", coverageAmount: 500_000_000, basePremium: 0, duration_months: 12 };

describe("validateInsurancePackageForm — pricing", () => {
  it("rate package does not require a base premium", () => {
    expect(validateInsurancePackageForm({ ...base, pricingMethod: "Rate", premiumRatePct: 1.4, minPremium: 5_000_000 })).toEqual({});
  });
  it("rate package requires a rate", () => {
    expect(validateInsurancePackageForm({ ...base, pricingMethod: "Rate", premiumRatePct: null })).toEqual({
      premiumRatePct: "Tỷ lệ phí phải lớn hơn 0 và không quá 100%.",
    });
  });
  it("rate above 100 is rejected", () => {
    expect(validateInsurancePackageForm({ ...base, pricingMethod: "Rate", premiumRatePct: 120 })).toEqual({
      premiumRatePct: "Tỷ lệ phí phải lớn hơn 0 và không quá 100%.",
    });
  });
  it("negative minimum premium is rejected", () => {
    expect(validateInsurancePackageForm({ ...base, pricingMethod: "Rate", premiumRatePct: 1.4, minPremium: -1 })).toEqual({
      minPremium: "Phí tối thiểu không được âm.",
    });
  });
  it("fixed package still requires a base premium", () => {
    expect(validateInsurancePackageForm({ ...base, pricingMethod: "Fixed" })).toEqual({
      basePremium: "Phí bảo hiểm phải lớn hơn 0.",
    });
  });
  it("commission over 100 is rejected", () => {
    expect(validateInsurancePackageForm({ ...base, basePremium: 480_700, pricingMethod: "Fixed", commissionRatePct: 101 })).toEqual({
      commissionRatePct: "Hoa hồng phải từ 0 đến 100%.",
    });
  });
  it("without pricing method behaves like before", () => {
    expect(validateInsurancePackageForm({ ...base, basePremium: 480_700 })).toEqual({});
  });
});

describe("validatePaymentLink", () => {
  it("valid https link", () => expect(validatePaymentLink("https://pay.example.test/abc")).toEqual({}));
  it("empty", () => expect(validatePaymentLink("  ")).toEqual({ paymentUrl: "Link thanh toán không hợp lệ." }));
  it("not a url", () => expect(validatePaymentLink("thanh toan o quay")).toEqual({ paymentUrl: "Link thanh toán không hợp lệ." }));
  it("non-http scheme", () => expect(validatePaymentLink("javascript:alert(1)")).toEqual({ paymentUrl: "Link thanh toán không hợp lệ." }));
});

describe("validateIssueForm", () => {
  it("valid without final premium", () => expect(validateIssueForm({ insurerPolicyNumber: "BH-001" })).toEqual({}));
  it("missing insurer number", () => {
    expect(validateIssueForm({ insurerPolicyNumber: " " })).toEqual({ insurerPolicyNumber: "Vui lòng nhập số hợp đồng do hãng cấp." });
  });
  it("too long insurer number", () => {
    expect(validateIssueForm({ insurerPolicyNumber: "N".repeat(51) })).toEqual({ insurerPolicyNumber: "Số hợp đồng tối đa 50 ký tự." });
  });
  it("zero final premium", () => {
    expect(validateIssueForm({ insurerPolicyNumber: "BH-001", finalPremium: 0 })).toEqual({ finalPremium: "Phí thực tế phải lớn hơn 0." });
  });
});

describe("validateClaimProgress", () => {
  it("processing needs nothing else", () => expect(validateClaimProgress({ status: "InsurerProcessing" })).toEqual({}));
  it("unknown status", () => expect(validateClaimProgress({ status: "Paid" })).toEqual({ status: "Trạng thái không hợp lệ." }));
  it("closing requires outcome", () => {
    expect(validateClaimProgress({ status: "Closed" })).toEqual({ insurerOutcome: "Vui lòng chọn kết quả hãng báo." });
  });
  it("approval requires amount", () => {
    expect(validateClaimProgress({ status: "Closed", insurerOutcome: "Approved", insurerSettledAmount: null })).toEqual({
      insurerSettledAmount: "Vui lòng nhập số tiền hãng chi trả (lớn hơn 0).",
    });
  });
  it("rejection cannot carry amount", () => {
    expect(validateClaimProgress({ status: "Closed", insurerOutcome: "Rejected", insurerSettledAmount: 1000 })).toEqual({
      insurerSettledAmount: "Hồ sơ bị hãng từ chối thì không có số tiền chi trả.",
    });
  });
  it("valid partial approval", () => {
    expect(validateClaimProgress({ status: "Closed", insurerOutcome: "PartiallyApproved", insurerSettledAmount: 2_000_000 })).toEqual({});
  });
});

describe("validateReason", () => {
  it("empty", () => expect(validateReason("  ")).toEqual({ reason: "Vui lòng nhập lý do." }));
  it("valid", () => expect(validateReason("Hãng không nhận xe trên 15 năm")).toEqual({}));
});
