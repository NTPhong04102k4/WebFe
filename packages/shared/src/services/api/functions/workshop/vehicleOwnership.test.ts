import { describe, expect, it } from "vitest";

import { canOverrideOdometer, canTransferOwner, isOdometerBelowMax, ODOMETER_OVERRIDE_REASONS } from "./vehicleOwnership";

describe("QĐ-09 vehicle ownership helpers", () => {
  it("lists the four approved reasons", () => {
    expect(ODOMETER_OVERRIDE_REASONS.length).toBe(4);
  });

  it("lets a workshop manager approve a lower odometer", () => {
    expect(canOverrideOdometer(["WorkshopManager", "Staff"])).toBe(true);
  });

  it("does not let a service advisor approve a lower odometer", () => {
    expect(canOverrideOdometer(["ServiceAdvisor", "Staff"])).toBe(false);
  });

  it("lets a service advisor transfer an owner", () => {
    expect(canTransferOwner(["ServiceAdvisor"])).toBe(true);
  });

  it("does not let a salesperson transfer an owner", () => {
    expect(canTransferOwner(["Sales"])).toBe(false);
  });

  it("recognises the odometer-below-max error", () => {
    expect(isOdometerBelowMax({ response: { data: { errorCode: "OdometerBelowMax" } } })).toBe(true);
  });

  it("ignores other errors", () => {
    expect(isOdometerBelowMax({ response: { data: { errorCode: "ValidationError" } } })).toBe(false);
  });
});
