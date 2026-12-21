import { describe, expect, it } from "vitest";
import {
  locationNameOf,
  roleNameOf,
  validateRecoveryForm,
  validateStaffForm,
  validateStaffPasswordForm,
  type StaffForm,
} from "../../pages/admin/Staff/staffHelpers";

const validCreateForm: StaffForm = {
  username: "sales01",
  email: "sales01@soldcars.vn",
  password: "secret123",
  fullName: "Nguyễn Văn A",
  phone: "0901234567",
  locationID: "1",
  roleID: "3",
};

describe("staffHelpers (Batch 3)", () => {
  it("validates staff creation and edit forms", () => {
    expect(validateStaffForm(validCreateForm, false)).toBeNull();
    expect(validateStaffForm({ ...validCreateForm, username: "ab" }, false)).toContain("Tên đăng nhập");
    expect(validateStaffForm({ ...validCreateForm, password: "123" }, false)).toContain("Mật khẩu");
    expect(validateStaffForm({ ...validCreateForm, password: "" }, true)).toBeNull();
    expect(validateStaffForm({ ...validCreateForm, email: "bad-email" }, true)).toContain("Email");
    expect(validateStaffForm({ ...validCreateForm, locationID: "" }, true)).toContain("chi nhánh");
    expect(validateStaffForm({ ...validCreateForm, roleID: "" }, true)).toContain("vai trò");
  });

  it("validates password change and superadmin recovery forms", () => {
    expect(validateStaffPasswordForm({ currentPassword: "", newPassword: "123" })).toContain("6 ký tự");
    expect(validateStaffPasswordForm({ currentPassword: "", newPassword: "newpass123" })).toBeNull();

    expect(
      validateRecoveryForm({ recoveryCode: "", newPassword: "newpass123", confirmPassword: "newpass123" })
    ).toContain("mã khôi phục");
    expect(
      validateRecoveryForm({ recoveryCode: "CODE", newPassword: "newpass123", confirmPassword: "other" })
    ).toContain("không khớp");
    expect(
      validateRecoveryForm({ recoveryCode: "CODE", newPassword: "newpass123", confirmPassword: "newpass123" })
    ).toBeNull();
  });

  it("uses Vietnamese fallbacks for role and location names", () => {
    expect(roleNameOf({ roleID: 5 } as never)).toBe("Vai trò #5");
    expect(locationNameOf({ locationID: 2 } as never)).toBe("Chi nhánh #2");
  });
});
