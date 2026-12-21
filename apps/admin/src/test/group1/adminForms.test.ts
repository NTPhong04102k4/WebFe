import { describe, expect, it } from "vitest";
import {
  validateInsuranceCompanyForm,
  validateInsurancePackageForm,
  validatePayrollForm,
  validateSkillForm,
  validateTechnicianForm,
} from "@/common/validation/adminForms";

describe("validateTechnicianForm", () => {
  it("empty form reports every field", () => {
    expect(validateTechnicianForm({ staffID: 0, levelID: 0, hireDate: "" })).toEqual({
      staffID: "Vui lòng chọn nhân viên.",
      levelID: "Vui lòng chọn cấp bậc.",
      hireDate: "Vui lòng chọn ngày vào làm.",
    });
  });
  it("valid form", () => {
    expect(validateTechnicianForm({ staffID: 3, levelID: 1, hireDate: "2026-12-21" })).toEqual({});
  });
});

describe("validateSkillForm", () => {
  it("empty form", () => {
    expect(validateSkillForm({ skillCode: "", skillName: "" })).toEqual({
      skillCode: "Vui lòng nhập mã kỹ năng.",
      skillName: "Vui lòng nhập tên kỹ năng.",
    });
  });
  it("whitespace only counts as empty", () => {
    expect(validateSkillForm({ skillCode: "   ", skillName: "Phanh" })).toEqual({
      skillCode: "Vui lòng nhập mã kỹ năng.",
    });
  });
  it("too long code", () => {
    expect(validateSkillForm({ skillCode: "X".repeat(31), skillName: "Phanh" })).toEqual({
      skillCode: "Mã kỹ năng tối đa 30 ký tự.",
    });
  });
  it("too long name", () => {
    expect(validateSkillForm({ skillCode: "BRAKE", skillName: "N".repeat(101) })).toEqual({
      skillName: "Tên kỹ năng tối đa 100 ký tự.",
    });
  });
  it("valid", () => {
    expect(validateSkillForm({ skillCode: "BRAKE", skillName: "Hệ thống phanh" })).toEqual({});
  });
});

describe("validatePayrollForm", () => {
  it("empty form", () => {
    expect(
      validatePayrollForm({ staffID: 0, payPeriod: "", baseSalary: 0, workingHours: 0, overtimeHours: 0 })
    ).toEqual({
      staffID: "Vui lòng chọn nhân viên.",
      payPeriod: "Vui lòng chọn kỳ lương.",
      baseSalary: "Lương cơ bản phải lớn hơn 0.",
    });
  });
  it("NaN salary", () => {
    expect(
      validatePayrollForm({ staffID: 2, payPeriod: "2026-12", baseSalary: Number.NaN, workingHours: 160, overtimeHours: 0 })
    ).toEqual({ baseSalary: "Lương cơ bản phải lớn hơn 0." });
  });
  it("working hours over a month", () => {
    expect(
      validatePayrollForm({ staffID: 2, payPeriod: "2026-12", baseSalary: 9_000_000, workingHours: 745, overtimeHours: 0 })
    ).toEqual({ workingHours: "Giờ làm phải từ 0 đến 744." });
  });
  it("negative overtime", () => {
    expect(
      validatePayrollForm({ staffID: 2, payPeriod: "2026-12", baseSalary: 9_000_000, workingHours: 160, overtimeHours: -1 })
    ).toEqual({ overtimeHours: "Giờ tăng ca phải từ 0 đến 300." });
  });
  it("valid", () => {
    expect(
      validatePayrollForm({ staffID: 2, payPeriod: "2026-12", baseSalary: 9_000_000, workingHours: 160, overtimeHours: 20 })
    ).toEqual({});
  });
});

describe("validateInsuranceCompanyForm", () => {
  it("empty form", () => {
    expect(validateInsuranceCompanyForm({ companyCode: "", companyName: "", email: "", hotline: "" })).toEqual({
      companyCode: "Vui lòng nhập mã công ty.",
      companyName: "Vui lòng nhập tên công ty.",
    });
  });
  it("bad email", () => {
    expect(validateInsuranceCompanyForm({ companyCode: "BV", companyName: "Bảo Việt", email: "abc@", hotline: "" })).toEqual({
      email: "Email không hợp lệ.",
    });
  });
  it("long hotline", () => {
    expect(
      validateInsuranceCompanyForm({ companyCode: "BV", companyName: "Bảo Việt", email: null, hotline: "1".repeat(26) })
    ).toEqual({ hotline: "Hotline tối đa 25 ký tự." });
  });
  it("long code", () => {
    expect(validateInsuranceCompanyForm({ companyCode: "C".repeat(21), companyName: "Bảo Việt" })).toEqual({
      companyCode: "Mã công ty tối đa 20 ký tự.",
    });
  });
  it("valid", () => {
    expect(
      validateInsuranceCompanyForm({ companyCode: "BV", companyName: "Bảo Việt", email: "cskh@baoviet.vn", hotline: "1900558899" })
    ).toEqual({});
  });
});

describe("validateInsurancePackageForm", () => {
  it("empty form", () => {
    expect(
      validateInsurancePackageForm({ companyID: 0, packageCode: "", packageName: "", coverageAmount: 0, basePremium: 0, duration_months: 12 })
    ).toEqual({
      companyID: "Vui lòng chọn công ty bảo hiểm.",
      packageCode: "Vui lòng nhập mã gói.",
      packageName: "Vui lòng nhập tên gói.",
      coverageAmount: "Số tiền bảo hiểm phải lớn hơn 0.",
      basePremium: "Phí bảo hiểm phải lớn hơn 0.",
    });
  });
  it("duration out of range", () => {
    expect(
      validateInsurancePackageForm({ companyID: 1, packageCode: "TNDS1", packageName: "TNDS", coverageAmount: 100_000_000, basePremium: 480_000, duration_months: 121 })
    ).toEqual({ duration_months: "Thời hạn phải từ 1 đến 120 tháng." });
  });
  it("fractional duration", () => {
    expect(
      validateInsurancePackageForm({ companyID: 1, packageCode: "TNDS1", packageName: "TNDS", coverageAmount: 100_000_000, basePremium: 480_000, duration_months: 1.5 })
    ).toEqual({ duration_months: "Thời hạn phải từ 1 đến 120 tháng." });
  });
  it("long code", () => {
    expect(
      validateInsurancePackageForm({ companyID: 1, packageCode: "P".repeat(31), packageName: "TNDS", coverageAmount: 1, basePremium: 1, duration_months: 12 })
    ).toEqual({ packageCode: "Mã gói tối đa 30 ký tự." });
  });
  it("valid", () => {
    expect(
      validateInsurancePackageForm({ companyID: 1, packageCode: "TNDS1", packageName: "TNDS", coverageAmount: 100_000_000, basePremium: 480_000, duration_months: 12 })
    ).toEqual({});
  });
});
