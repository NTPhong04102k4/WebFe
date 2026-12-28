import type { StaffResponse } from "@soldcars/shared/services/api/functions/staff/staff.types";
import type { LocationResponse } from "@soldcars/shared/shared/types/Reponse/Location";

export type StaffForm = {
  username: string;
  email: string;
  password: string;
  fullName: string;
  phone: string;
  locationID: string;
  roleID: string;
};

export type PasswordForm = {
  currentPassword: string;
  newPassword: string;
};

export type RecoveryForm = {
  recoveryCode: string;
  newPassword: string;
  confirmPassword: string;
};

export type LocationOption = LocationResponse & {
  locationID?: number;
  id?: number;
};

/**
 * Vai trò nhân viên, RoleID theo thứ tự seed database/migrations/0014_seed_reference_data.sql
 * (4 = Customer, không dùng cho nhân viên). system = vai trò quản trị hệ thống.
 */
export const ROLE_OPTIONS = [
  { value: "1", label: "Quản trị cao nhất (SuperAdmin)", system: true },
  { value: "2", label: "Quản trị viên (Admin)", system: true },
  { value: "3", label: "Nhân viên chung (Staff)", system: false },
  { value: "5", label: "Trưởng phòng kinh doanh (SalesManager)", system: false },
  { value: "6", label: "Nhân viên kinh doanh (Sales)", system: false },
  { value: "7", label: "Cố vấn dịch vụ (ServiceAdvisor)", system: false },
  { value: "8", label: "Kế toán (Accountant)", system: false },
  { value: "9", label: "Lễ tân (Receptionist)", system: false },
  { value: "10", label: "Kỹ thuật viên (Technician)", system: false },
  // Migration 0020; mỗi xưởng một người (DB chặn người thứ hai và chặn đặt ngoài chi nhánh loại Workshop).
  { value: "11", label: "Quản lý xưởng (WorkshopManager)", system: false },
] as const;

/** Vai trò người dùng hiện tại được gán: Admin chỉ vai trò nghiệp vụ (khớp StaffAccountPolicy ở backend). */
export function assignableRoleOptions(isSuperAdmin: boolean) {
  return ROLE_OPTIONS.filter((r) => isSuperAdmin || !r.system);
}

/** Admin không sửa tài khoản Admin/SuperAdmin; SuperAdmin sửa được mọi tài khoản. */
export function canManageStaffAccount(isSuperAdmin: boolean, roleName: string | null | undefined) {
  return isSuperAdmin || (roleName !== "Admin" && roleName !== "SuperAdmin");
}

export const DEFAULT_PAGE_SIZE = 20;

export const staffDefaults: StaffForm = {
  username: "",
  email: "",
  password: "",
  fullName: "",
  phone: "",
  locationID: "",
  roleID: "3",
};

export function staffIdOf(staff: StaffResponse) {
  return staff.staffID ?? staff.id ?? 0;
}

export function locationIdOf(location: LocationOption, index: number) {
  return location.locationID ?? location.id ?? index + 1;
}

export function isActiveStaff(staff: StaffResponse) {
  return staff.isActive !== false;
}

export function roleNameOf(staff: StaffResponse) {
  return staff.roleName ?? staff.role ?? `Vai trò #${staff.roleID ?? "-"}`;
}

export function locationNameOf(staff: StaffResponse) {
  return staff.locationName ?? staff.location ?? `Chi nhánh #${staff.locationID ?? "-"}`;
}

export function sameStaff(currentUserId: number | undefined, staff: StaffResponse) {
  return currentUserId != null && currentUserId === staffIdOf(staff);
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateStaffForm(values: StaffForm, isEditing: boolean): string | null {
  if (!isEditing) {
    if (!values.username.trim() || values.username.trim().length < 3) {
      return "Tên đăng nhập phải có ít nhất 3 ký tự.";
    }
    if (!values.password || values.password.length < 6) {
      return "Mật khẩu phải có ít nhất 6 ký tự.";
    }
  }
  if (!values.fullName.trim()) return "Vui lòng nhập họ tên nhân viên.";
  if (!EMAIL_REGEX.test(values.email.trim())) return "Email không đúng định dạng.";
  if (!values.phone.trim() || values.phone.trim().length < 8) {
    return "Số điện thoại phải có ít nhất 8 ký tự.";
  }
  if (!Number(values.locationID)) return "Vui lòng chọn chi nhánh.";
  if (!Number(values.roleID)) return "Vui lòng chọn vai trò.";
  return null;
}

export function validateStaffPasswordForm(values: PasswordForm): string | null {
  if (!values.newPassword || values.newPassword.length < 6) {
    return "Mật khẩu mới phải có ít nhất 6 ký tự.";
  }
  return null;
}

export function validateRecoveryForm(values: RecoveryForm): string | null {
  if (!values.recoveryCode.trim()) return "Vui lòng nhập mã khôi phục.";
  if (!values.newPassword || values.newPassword.length < 6) {
    return "Mật khẩu mới phải có ít nhất 6 ký tự.";
  }
  if (values.newPassword !== values.confirmPassword) {
    return "Mật khẩu xác nhận không khớp.";
  }
  return null;
}
