import { describe, expect, it } from "vitest";
import { createEmptyPayrollForm } from "../../pages/admin/HR/Payroll/usePayrollHandler";
import {
  STATUS_LABELS,
  VALID_STATUS_TRANSITIONS,
} from "../../pages/admin/Workshop/WorkOrders/index";

describe("workshop & HR helpers (Batch 4)", () => {
  it("creates payroll default form with local YYYY-MM-01 period", () => {
    const form = createEmptyPayrollForm(new Date(2026, 4, 15));
    expect(form.payPeriod).toBe("2026-05-01");
    expect(form.staffID).toBe(0);
    expect(form.baseSalary).toBe(0);
  });

  it("provides Vietnamese labels for every work order status", () => {
    for (const status of Object.keys(VALID_STATUS_TRANSITIONS)) {
      expect(STATUS_LABELS[status]).toBeTruthy();
    }
    expect(VALID_STATUS_TRANSITIONS.Delivered).toEqual([]);
    expect(VALID_STATUS_TRANSITIONS.Cancelled).toEqual([]);
  });
});
