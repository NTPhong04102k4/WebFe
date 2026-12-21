import { describe, expect, it } from "vitest";
import {
  formatInspectionDate,
  getInspectionBadgeMeta,
} from "../../views/customer/CarDetail/components/CarInspectionCard";

describe("CarInspectionCard helpers (Batch 5)", () => {
  it("always labels IsDemo inspections as 'Phiếu minh hoạ' even if isValid is true", () => {
    const meta = getInspectionBadgeMeta({ isDemo: true, isValid: true, result: "Passed" });
    expect(meta.kind).toBe("demo");
    expect(meta.label).toBe("Phiếu minh hoạ");
  });

  it("labels non-demo valid inspections as Certified", () => {
    const meta = getInspectionBadgeMeta({ isDemo: false, isValid: true, result: "Passed" });
    expect(meta.kind).toBe("certified");
    expect(meta.label).toContain("Certified");
  });

  it("handles failed and expired non-demo inspections", () => {
    expect(
      getInspectionBadgeMeta({ isDemo: false, isValid: false, result: "Failed" }).label
    ).toBe("Không đạt kiểm định");
    expect(
      getInspectionBadgeMeta({ isDemo: false, isValid: false, result: "Passed" }).label
    ).toBe("Hết hạn / Chưa chứng nhận");
  });

  it("formats DateOnly strings without timezone drift", () => {
    expect(formatInspectionDate("2026-12-31")).toBe("31/12/2026");
    expect(formatInspectionDate(null)).toBe("—");
  });
});
