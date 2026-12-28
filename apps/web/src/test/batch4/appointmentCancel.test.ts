import { describe, expect, it } from "vitest";
import { canCancelAppointment } from "../../common/utils/appointmentProgress";

describe("canCancelAppointment", () => {
  it("allows a pending appointment", () => expect(canCancelAppointment("Pending")).toBe(true));
  it("allows a scheduled appointment", () => expect(canCancelAppointment("Scheduled")).toBe(true));
  it("refuses once staff have confirmed", () => expect(canCancelAppointment("Confirmed")).toBe(false));
});
