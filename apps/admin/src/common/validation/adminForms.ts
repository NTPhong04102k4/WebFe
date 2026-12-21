export type TechnicianFormField = "staffID" | "levelID" | "hireDate";
export type SkillFormField = "skillCode" | "skillName";
export type PayrollFormField =
  | "staffID"
  | "payPeriod"
  | "baseSalary"
  | "workingHours"
  | "overtimeHours";
export type InsuranceCompanyFormField =
  | "companyCode"
  | "companyName"
  | "email"
  | "hotline";
export type InsurancePackageFormField =
  | "companyID"
  | "packageCode"
  | "packageName"
  | "coverageAmount"
  | "basePremium"
  | "duration_months";

export function validateTechnicianForm(f: {
  staffID: number;
  levelID: number;
  hireDate: string;
}): Partial<Record<TechnicianFormField, string>> {
  const errors: Partial<Record<TechnicianFormField, string>> = {};
  if (!Number.isFinite(f.staffID) || f.staffID <= 0) {
    errors.staffID = "Vui lòng chọn nhân viên.";
  }
  if (!Number.isFinite(f.levelID) || f.levelID <= 0) {
    errors.levelID = "Vui lòng chọn cấp bậc.";
  }
  if (!f.hireDate.trim()) {
    errors.hireDate = "Vui lòng chọn ngày vào làm.";
  }
  return errors;
}

export function validateSkillForm(f: {
  skillCode: string;
  skillName: string;
}): Partial<Record<SkillFormField, string>> {
  const errors: Partial<Record<SkillFormField, string>> = {};
  const skillCode = f.skillCode.trim();
  const skillName = f.skillName.trim();

  if (!skillCode) {
    errors.skillCode = "Vui lòng nhập mã kỹ năng.";
  } else if (skillCode.length > 30) {
    errors.skillCode = "Mã kỹ năng tối đa 30 ký tự.";
  }

  if (!skillName) {
    errors.skillName = "Vui lòng nhập tên kỹ năng.";
  } else if (skillName.length > 100) {
    errors.skillName = "Tên kỹ năng tối đa 100 ký tự.";
  }

  return errors;
}

export function validatePayrollForm(f: {
  staffID: number;
  payPeriod: string;
  baseSalary: number;
  workingHours: number;
  overtimeHours: number;
}): Partial<Record<PayrollFormField, string>> {
  const errors: Partial<Record<PayrollFormField, string>> = {};

  if (!Number.isFinite(f.staffID) || f.staffID <= 0) {
    errors.staffID = "Vui lòng chọn nhân viên.";
  }
  if (!f.payPeriod.trim()) {
    errors.payPeriod = "Vui lòng chọn kỳ lương.";
  }
  if (!Number.isFinite(f.baseSalary) || f.baseSalary <= 0) {
    errors.baseSalary = "Lương cơ bản phải lớn hơn 0.";
  }
  if (!Number.isFinite(f.workingHours) || f.workingHours < 0 || f.workingHours > 744) {
    errors.workingHours = "Giờ làm phải từ 0 đến 744.";
  }
  if (!Number.isFinite(f.overtimeHours) || f.overtimeHours < 0 || f.overtimeHours > 300) {
    errors.overtimeHours = "Giờ tăng ca phải từ 0 đến 300.";
  }

  return errors;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateInsuranceCompanyForm(f: {
  companyCode: string;
  companyName: string;
  email?: string | null;
  hotline?: string | null;
}): Partial<Record<InsuranceCompanyFormField, string>> {
  const errors: Partial<Record<InsuranceCompanyFormField, string>> = {};
  const companyCode = f.companyCode.trim();
  const companyName = f.companyName.trim();
  const email = (f.email ?? "").trim();
  const hotline = (f.hotline ?? "").trim();

  if (!companyCode) {
    errors.companyCode = "Vui lòng nhập mã công ty.";
  } else if (companyCode.length > 20) {
    errors.companyCode = "Mã công ty tối đa 20 ký tự.";
  }

  if (!companyName) {
    errors.companyName = "Vui lòng nhập tên công ty.";
  } else if (companyName.length > 200) {
    errors.companyName = "Tên công ty tối đa 200 ký tự.";
  }

  if (email && !EMAIL_RE.test(email)) {
    errors.email = "Email không hợp lệ.";
  }

  if (hotline.length > 25) {
    errors.hotline = "Hotline tối đa 25 ký tự.";
  }

  return errors;
}

export function validateInsurancePackageForm(f: {
  companyID: number;
  packageCode: string;
  packageName: string;
  coverageAmount: number;
  basePremium: number;
  duration_months: number;
}): Partial<Record<InsurancePackageFormField, string>> {
  const errors: Partial<Record<InsurancePackageFormField, string>> = {};
  const packageCode = f.packageCode.trim();
  const packageName = f.packageName.trim();

  if (!Number.isFinite(f.companyID) || f.companyID <= 0) {
    errors.companyID = "Vui lòng chọn công ty bảo hiểm.";
  }

  if (!packageCode) {
    errors.packageCode = "Vui lòng nhập mã gói.";
  } else if (packageCode.length > 30) {
    errors.packageCode = "Mã gói tối đa 30 ký tự.";
  }

  if (!packageName) {
    errors.packageName = "Vui lòng nhập tên gói.";
  }

  if (!Number.isFinite(f.coverageAmount) || f.coverageAmount <= 0) {
    errors.coverageAmount = "Số tiền bảo hiểm phải lớn hơn 0.";
  }

  if (!Number.isFinite(f.basePremium) || f.basePremium <= 0) {
    errors.basePremium = "Phí bảo hiểm phải lớn hơn 0.";
  }

  if (!Number.isInteger(f.duration_months) || f.duration_months < 1 || f.duration_months > 120) {
    errors.duration_months = "Thời hạn phải từ 1 đến 120 tháng.";
  }

  return errors;
}
