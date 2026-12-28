import { describe, expect, it } from "vitest";
import { validateClaimRequest, validatePolicyRequest } from "@/views/account/insurance/insuranceForm";

const TODAY = "2026-12-21";

describe("validatePolicyRequest", () => {
  it("empty form", () => {
    expect(validatePolicyRequest({ customerVehicleID: 0, packageID: 0, startDate: "", locationID: 0 }, TODAY)).toEqual({
      customerVehicleID: "Vui lòng chọn xe.",
      packageID: "Vui lòng chọn gói bảo hiểm.",
      startDate: "Vui lòng chọn ngày bắt đầu.",
      locationID: "Vui lòng chọn chi nhánh phụ trách.",
    });
  });
  it("start date in the past", () => {
    expect(validatePolicyRequest({ customerVehicleID: 1, packageID: 2, locationID: 2, startDate: "2026-12-20" }, TODAY)).toEqual({
      startDate: "Ngày bắt đầu không được trước hôm nay.",
    });
  });
  it("today is allowed", () => {
    expect(validatePolicyRequest({ customerVehicleID: 1, packageID: 2, locationID: 2, startDate: TODAY, pricingMethod: "Fixed" }, TODAY)).toEqual({});
  });
  it("rate package needs vehicle value", () => {
    expect(
      validatePolicyRequest({ customerVehicleID: 1, packageID: 2, locationID: 2, startDate: TODAY, pricingMethod: "Rate", vehicleValue: 0 }, TODAY)
    ).toEqual({ vehicleValue: "Vui lòng nhập giá trị xe." });
  });
  it("rate package with vehicle value", () => {
    expect(
      validatePolicyRequest({ customerVehicleID: 1, packageID: 2, locationID: 2, startDate: TODAY, pricingMethod: "Rate", vehicleValue: 900_000_000 }, TODAY)
    ).toEqual({});
  });
  it("fixed package ignores vehicle value", () => {
    expect(
      validatePolicyRequest({ customerVehicleID: 1, packageID: 2, locationID: 2, startDate: TODAY, pricingMethod: "Fixed", vehicleValue: null }, TODAY)
    ).toEqual({});
  });
  it("branch is required (QĐ-02 Q4)", () => {
    expect(validatePolicyRequest({ customerVehicleID: 1, packageID: 2, locationID: 0, startDate: TODAY, pricingMethod: "Fixed" }, TODAY)).toEqual({
      locationID: "Vui lòng chọn chi nhánh phụ trách.",
    });
  });
});

const POLICY = { startDate: "2026-01-01", endDate: "2027-01-01" };

describe("validateClaimRequest", () => {
  it("empty form", () => {
    expect(validateClaimRequest({ incidentDate: "", description: " ", claimAmount: 0 }, POLICY, TODAY)).toEqual({
      incidentDate: "Vui lòng chọn ngày xảy ra sự cố.",
      description: "Vui lòng mô tả sự cố.",
    });
  });
  it("incident in the future", () => {
    expect(validateClaimRequest({ incidentDate: "2026-12-22", description: "Va quẹt", claimAmount: 0 }, POLICY, TODAY)).toEqual({
      incidentDate: "Ngày xảy ra sự cố không được sau hôm nay.",
    });
  });
  it("incident before the policy started", () => {
    expect(validateClaimRequest({ incidentDate: "2025-12-31", description: "Va quẹt", claimAmount: 0 }, POLICY, TODAY)).toEqual({
      incidentDate: "Ngày xảy ra sự cố nằm ngoài thời hạn hợp đồng.",
    });
  });
  it("description too long", () => {
    expect(validateClaimRequest({ incidentDate: TODAY, description: "x".repeat(2001), claimAmount: 0 }, POLICY, TODAY)).toEqual({
      description: "Mô tả tối đa 2000 ký tự.",
    });
  });
  it("negative estimate", () => {
    expect(validateClaimRequest({ incidentDate: TODAY, description: "Va quẹt", claimAmount: -1 }, POLICY, TODAY)).toEqual({
      claimAmount: "Thiệt hại ước tính không được âm.",
    });
  });
  it("NaN estimate", () => {
    expect(validateClaimRequest({ incidentDate: TODAY, description: "Va quẹt", claimAmount: Number.NaN }, POLICY, TODAY)).toEqual({
      claimAmount: "Thiệt hại ước tính không được âm.",
    });
  });
  it("valid on the first day of the policy", () => {
    expect(validateClaimRequest({ incidentDate: "2026-01-01", description: "Va quẹt", claimAmount: 3_000_000 }, POLICY, TODAY)).toEqual({});
  });
});
