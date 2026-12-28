import { describe, expect, it } from "vitest";
import {
  canAccessStaffBackend,
  isStaffTierRole,
  primaryRoleFromClaim,
} from "@soldcars/shared/common/utils/roles";
import { decodeToken } from "@soldcars/shared/common/utils/jwtDecode";

const ROLE_CLAIM = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";

/** JWT không chữ ký — jwt-decode chỉ đọc payload. */
function fakeToken(payload: Record<string, unknown>): string {
  const enc = (o: unknown) =>
    btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/=+$/, "").replace(/\+/g, "-").replace(/\//g, "_");
  return `${enc({ alg: "none", typ: "JWT" })}.${enc(payload)}.`;
}

describe("isStaffTierRole", () => {
  it("Sales", () => expect(isStaffTierRole("Sales")).toBe(true));
  it("SalesManager", () => expect(isStaffTierRole("SalesManager")).toBe(true));
  it("ServiceAdvisor", () => expect(isStaffTierRole("ServiceAdvisor")).toBe(true));
  it("WorkshopManager", () => expect(isStaffTierRole("WorkshopManager")).toBe(true));
  it("Technician", () => expect(isStaffTierRole("Technician")).toBe(true));
  it("Accountant", () => expect(isStaffTierRole("Accountant")).toBe(true));
  it("Receptionist", () => expect(isStaffTierRole("Receptionist")).toBe(true));
  it("Staff", () => expect(isStaffTierRole("Staff")).toBe(true));
  it("case-insensitive", () => expect(isStaffTierRole("sales")).toBe(true));
  it("Admin is system admin, not staff tier", () => expect(isStaffTierRole("Admin")).toBe(false));
  it("SuperAdmin is not staff tier", () => expect(isStaffTierRole("SuperAdmin")).toBe(false));
  it("Customer", () => expect(isStaffTierRole("Customer")).toBe(false));
  it("undefined", () => expect(isStaffTierRole(undefined)).toBe(false));
});

describe("canAccessStaffBackend", () => {
  it("token roles of a sales employee", () => expect(canAccessStaffBackend(["Sales", "Staff"])).toBe(true));
  it("old token without Staff claim still works", () => expect(canAccessStaffBackend(["Technician"])).toBe(true));
  it("admin", () => expect(canAccessStaffBackend(["Admin"])).toBe(true));
  it("customer is denied", () => expect(canAccessStaffBackend(["Customer"])).toBe(false));
  it("no roles is denied", () => expect(canAccessStaffBackend([])).toBe(false));
});

describe("primaryRoleFromClaim", () => {
  it("single role", () => expect(primaryRoleFromClaim("Admin")).toBe("Admin"));
  it("array keeps the real role first", () => expect(primaryRoleFromClaim(["Sales", "Staff"])).toBe("Sales"));
  it("missing claim falls back to Customer", () => expect(primaryRoleFromClaim(undefined)).toBe("Customer"));
  it("empty array falls back to Customer", () => expect(primaryRoleFromClaim([])).toBe("Customer"));
  it("blank string falls back to Customer", () => expect(primaryRoleFromClaim("  ")).toBe("Customer"));
});

describe("decodeToken with multiple role claims", () => {
  it("staff token exposes the real role as a string", () => {
    const token = fakeToken({ [ROLE_CLAIM]: ["ServiceAdvisor", "Staff"], StaffID: "14", name: "Phạm Quốc Bảo" });
    expect(decodeToken(token)?.role).toBe("ServiceAdvisor");
  });
  it("admin token keeps a single role", () => {
    const token = fakeToken({ [ROLE_CLAIM]: "Admin", StaffID: "2" });
    expect(decodeToken(token)?.role).toBe("Admin");
  });
  it("staff id is read", () => {
    const token = fakeToken({ [ROLE_CLAIM]: ["Sales", "Staff"], StaffID: "7" });
    expect(decodeToken(token)?.id).toBe(7);
  });
});
