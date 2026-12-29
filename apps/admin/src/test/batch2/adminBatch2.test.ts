import { describe, expect, it } from "vitest";

import {
  formatOrdersCsv,
  ORDER_STATUS_LABELS,
  PAY_STATUS_LABELS,
} from "@/pages/admin/Orders/useOrdersHandler";
import {
  fmtPeriodLabel,
  getCurrentMonthRange,
  groupByFromRange,
  payrollStatusLabel,
} from "@/pages/admin/Finance/financeHelpers";
import { validateFinancePayrollForm } from "@/pages/admin/Finance/PayrollFormModal";
import { validatePremiumPlanForm } from "@/pages/admin/PremiumPlans/PremiumPlanFormModal";

describe("Orders CSV & status helpers", () => {
  it("formatOrdersCsv prepends UTF-8 BOM and translates statuses to Vietnamese", () => {
    const csv = formatOrdersCsv([
      {
        orderNumber: "SC-001",
        customerName: "Nguyễn Văn A",
        customerEmail: "a@test.vn",
        totalAmount: 500000000,
        orderStatus: "Processing",
        paymentStatus: "PartialPaid",
        paymentDate: "2026-12-21",
      },
    ]);

    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("Đang xử lý");
    expect(csv).toContain("Thanh toán một phần");
  });

  it("formatOrdersCsv escapes commas and double quotes per RFC 4180", () => {
    const csv = formatOrdersCsv([
      {
        orderNumber: "SC-002",
        customerName: 'Công ty "A, B"',
        customerEmail: "ab@test.vn",
        totalAmount: 100000,
        orderStatus: "Pending",
        paymentStatus: "Pending",
      },
    ]);

    expect(csv).toContain('"Công ty ""A, B"""');
  });

  it("provides Vietnamese labels for all order and payment statuses", () => {
    expect(ORDER_STATUS_LABELS.Cancelled).toBe("Đã huỷ");
    expect(PAY_STATUS_LABELS.Pending).toBe("Chờ thanh toán");
    expect(PAY_STATUS_LABELS.PartialPaid).toBe("Thanh toán một phần");
    expect(PAY_STATUS_LABELS.Failed).toBe("Thanh toán thất bại");
  });
});

describe("Finance helpers & payroll validation", () => {
  it("payrollStatusLabel maps Draft, Approved, Paid to Vietnamese", () => {
    expect(payrollStatusLabel("Draft")).toBe("Nháp");
    expect(payrollStatusLabel("Approved")).toBe("Đã duyệt");
    expect(payrollStatusLabel("Paid")).toBe("Đã trả");
    expect(payrollStatusLabel(null)).toBe("—");
  });

  it("getCurrentMonthRange returns local first and last day of given date", () => {
    const range = getCurrentMonthRange(new Date(2026, 1, 15));
    expect(range).toEqual({ from: "2026-02-01", to: "2026-02-28" });
  });

  it("groupByFromRange chooses Day for <=31 days and Month for longer spans", () => {
    expect(groupByFromRange("2026-12-01", "2026-12-31")).toBe("Day");
    expect(groupByFromRange("2026-01-01", "2026-06-30")).toBe("Month");
  });

  it("fmtPeriodLabel formats YYYY-MM and YYYY-MM-DD", () => {
    expect(fmtPeriodLabel("2026-12")).toBe("Tháng 12/2026");
    expect(fmtPeriodLabel("2026-12-21")).toBe("21/12/2026");
  });

  it("validateFinancePayrollForm rejects missing staff, bad period, and negative numbers", () => {
    const errs = validateFinancePayrollForm({
      staffID: 0,
      payPeriod: "2026/12",
      baseSalary: -1,
      workingHours: -5,
      overtimeHours: -1,
      jobsCompleted: -2,
      commissionAmount: -10,
      bonusAmount: -10,
      deductionAmount: -10,
      taxAmount: -10,
      notes: "",
    });

    expect(errs.staffID).toBeTruthy();
    expect(errs.payPeriod).toBeTruthy();
    expect(errs.baseSalary).toBeTruthy();
    expect(errs.workingHours).toBeTruthy();
    expect(errs.overtimeHours).toBeTruthy();
    expect(errs.jobsCompleted).toBeTruthy();
    expect(errs.commissionAmount).toBeTruthy();
    expect(errs.bonusAmount).toBeTruthy();
    expect(errs.deductionAmount).toBeTruthy();
    expect(errs.taxAmount).toBeTruthy();
  });

  it("validateFinancePayrollForm passes valid payload", () => {
    const errs = validateFinancePayrollForm({
      staffID: 5,
      payPeriod: "2026-12",
      baseSalary: 12000000,
      workingHours: 160,
      overtimeHours: 8,
      jobsCompleted: 12,
      commissionAmount: 500000,
      bonusAmount: 1000000,
      deductionAmount: 0,
      taxAmount: 200000,
      notes: "",
    });
    expect(errs).toEqual({});
  });
});

describe("PremiumPlan form validation", () => {
  it("rejects blank code/name and negative prices or limits", () => {
    const errs = validatePremiumPlanForm({
      planCode: "   ",
      planName: "",
      monthlyPrice: -100,
      yearlyPrice: -1000,
      maxCarsView: -1,
      serviceDiscountPercent: 101,
    });

    expect(errs.planCode).toBeTruthy();
    expect(errs.planName).toBeTruthy();
    expect(errs.monthlyPrice).toBeTruthy();
    expect(errs.yearlyPrice).toBeTruthy();
    expect(errs.maxCarsView).toBeTruthy();
    expect(errs.serviceDiscountPercent).toBeTruthy();
  });

  it("accepts valid plan with null unlimited limits", () => {
    const errs = validatePremiumPlanForm({
      planCode: "GOLD",
      planName: "Gói Vàng",
      monthlyPrice: 199000,
      yearlyPrice: 1990000,
      maxCarsView: null,
      serviceDiscountPercent: 5,
    });
    expect(errs).toEqual({});
  });
});
