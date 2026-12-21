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
  | "hotline"
  | "website"
  | "claimHotline"
  | "claimUrl";
export type InsurancePackageFormField =
  | "companyID"
  | "packageCode"
  | "packageName"
  | "coverageAmount"
  | "basePremium"
  | "duration_months"
  | "premiumRatePct"
  | "minPremium"
  | "commissionRatePct";
export type IssuePolicyFormField = "insurerPolicyNumber" | "finalPremium";
export type ClaimProgressFormField =
  | "status"
  | "insurerOutcome"
  | "insurerSettledAmount";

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

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function validateInsuranceCompanyForm(f: {
  companyCode: string;
  companyName: string;
  email?: string | null;
  hotline?: string | null;
  website?: string | null;
  claimHotline?: string | null;
  claimUrl?: string | null;
}): Partial<Record<InsuranceCompanyFormField, string>> {
  const errors: Partial<Record<InsuranceCompanyFormField, string>> = {};
  const companyCode = f.companyCode.trim();
  const companyName = f.companyName.trim();
  const email = (f.email ?? "").trim();
  const hotline = (f.hotline ?? "").trim();
  const website = (f.website ?? "").trim();
  const claimHotline = (f.claimHotline ?? "").trim();
  const claimUrl = (f.claimUrl ?? "").trim();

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

  if (website && !isValidHttpUrl(website)) {
    errors.website = "Website không đúng định dạng URL.";
  }

  if (claimHotline.length > 25) {
    errors.claimHotline = "Hotline bồi thường tối đa 25 ký tự.";
  }

  if (claimUrl && !isValidHttpUrl(claimUrl)) {
    errors.claimUrl = "Link bồi thường không đúng định dạng URL.";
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
  pricingMethod?: string | null;
  premiumRatePct?: number | null;
  minPremium?: number | null;
  commissionRatePct?: number | null;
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

  if (f.pricingMethod === "Rate") {
    if (
      f.premiumRatePct == null ||
      !Number.isFinite(f.premiumRatePct) ||
      f.premiumRatePct <= 0 ||
      f.premiumRatePct > 100
    ) {
      errors.premiumRatePct = "Tỷ lệ phí phải lớn hơn 0 và không quá 100%.";
    }
    if (
      f.minPremium != null &&
      (!Number.isFinite(f.minPremium) || f.minPremium < 0)
    ) {
      errors.minPremium = "Phí tối thiểu không được âm.";
    }
  } else if (!Number.isFinite(f.basePremium) || f.basePremium <= 0) {
    errors.basePremium = "Phí bảo hiểm phải lớn hơn 0.";
  }

  if (
    f.commissionRatePct != null &&
    (!Number.isFinite(f.commissionRatePct) ||
      f.commissionRatePct < 0 ||
      f.commissionRatePct > 100)
  ) {
    errors.commissionRatePct = "Hoa hồng phải từ 0 đến 100%.";
  }

  if (!Number.isInteger(f.duration_months) || f.duration_months < 1 || f.duration_months > 120) {
    errors.duration_months = "Thời hạn phải từ 1 đến 120 tháng.";
  }

  return errors;
}

export function validatePaymentLink(url: string): { paymentUrl?: string } {
  const trimmed = url.trim();
  if (!trimmed || !isValidHttpUrl(trimmed)) {
    return { paymentUrl: "Link thanh toán không hợp lệ." };
  }
  return {};
}

export function validateIssueForm(f: {
  insurerPolicyNumber: string;
  finalPremium?: number | null;
}): Partial<Record<IssuePolicyFormField, string>> {
  const errors: Partial<Record<IssuePolicyFormField, string>> = {};
  const insurerPolicyNumber = f.insurerPolicyNumber.trim();

  if (!insurerPolicyNumber) {
    errors.insurerPolicyNumber = "Vui lòng nhập số hợp đồng do hãng cấp.";
  } else if (insurerPolicyNumber.length > 50) {
    errors.insurerPolicyNumber = "Số hợp đồng tối đa 50 ký tự.";
  }

  if (
    f.finalPremium != null &&
    (!Number.isFinite(f.finalPremium) || f.finalPremium <= 0)
  ) {
    errors.finalPremium = "Phí thực tế phải lớn hơn 0.";
  }

  return errors;
}

export function validateClaimProgress(f: {
  status: string;
  insurerOutcome?: string | null;
  insurerSettledAmount?: number | null;
}): Partial<Record<ClaimProgressFormField, string>> {
  const errors: Partial<Record<ClaimProgressFormField, string>> = {};

  if (f.status !== "InsurerProcessing" && f.status !== "Closed") {
    errors.status = "Trạng thái không hợp lệ.";
    return errors;
  }

  if (f.status === "Closed") {
    if (!f.insurerOutcome) {
      errors.insurerOutcome = "Vui lòng chọn kết quả hãng báo.";
    } else if (
      f.insurerOutcome === "Approved" ||
      f.insurerOutcome === "PartiallyApproved"
    ) {
      if (
        typeof f.insurerSettledAmount !== "number" ||
        !Number.isFinite(f.insurerSettledAmount) ||
        f.insurerSettledAmount <= 0
      ) {
        errors.insurerSettledAmount =
          "Vui lòng nhập số tiền hãng chi trả (lớn hơn 0).";
      }
    } else if (
      f.insurerOutcome === "Rejected" &&
      typeof f.insurerSettledAmount === "number" &&
      Number.isFinite(f.insurerSettledAmount) &&
      f.insurerSettledAmount > 0
    ) {
      errors.insurerSettledAmount =
        "Hồ sơ bị hãng từ chối thì không có số tiền chi trả.";
    }
  }

  return errors;
}

export function validateReason(reason: string): { reason?: string } {
  if (!reason.trim()) {
    return { reason: "Vui lòng nhập lý do." };
  }
  return {};
}
