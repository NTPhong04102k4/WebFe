import { describe, expect, it } from "vitest";
import {
  assignableRoleOptions,
  canManageStaffAccount,
} from "@/pages/admin/Staff/staffHelpers";

describe("assignableRoleOptions", () => {
  it("SuperAdmin gán được mọi vai trò, gồm Admin và SuperAdmin", () => {
    const values = assignableRoleOptions(true).map((r) => r.value);
    expect(values).toEqual(["1", "2", "3", "5", "6", "7", "8", "9", "10", "11"]);
  });

  it("Admin chỉ gán vai trò nghiệp vụ", () => {
    const values = assignableRoleOptions(false).map((r) => r.value);
    expect(values).toEqual(["3", "5", "6", "7", "8", "9", "10", "11"]);
  });
});

describe("canManageStaffAccount", () => {
  it("SuperAdmin sửa được tài khoản Admin", () => {
    expect(canManageStaffAccount(true, "Admin")).toBe(true);
  });

  it("Admin sửa được tài khoản Sales", () => {
    expect(canManageStaffAccount(false, "Sales")).toBe(true);
  });

  it("Admin không sửa được tài khoản Admin khác", () => {
    expect(canManageStaffAccount(false, "Admin")).toBe(false);
  });

  it("Admin không sửa được tài khoản SuperAdmin", () => {
    expect(canManageStaffAccount(false, "SuperAdmin")).toBe(false);
  });
});
