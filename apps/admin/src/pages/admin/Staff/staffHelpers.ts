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

export const ROLE_OPTIONS = [
  { value: "1", label: "Quản trị cao nhất (SuperAdmin)" },
  { value: "2", label: "Quản trị viên (Admin)" },
  { value: "3", label: "Nhân viên (Staff)" },
] as const;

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
