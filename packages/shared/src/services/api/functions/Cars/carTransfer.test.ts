import { describe, expect, it } from "vitest";

import { canTransferCar } from "./carTransfer.api";

describe("QĐ-37 car transfer roles", () => {
  it("lets a sales manager transfer", () => {
    expect(canTransferCar("SalesManager")).toBe(true);
  });

  it("lets an admin transfer", () => {
    expect(canTransferCar("Admin")).toBe(true);
  });

  it("does not let a salesperson transfer", () => {
    expect(canTransferCar("Sales")).toBe(false);
  });

  it("does not let an anonymous user transfer", () => {
    expect(canTransferCar(null)).toBe(false);
  });
});
