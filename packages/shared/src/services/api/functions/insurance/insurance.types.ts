import type { PagedResult } from "../hr/hr.types";

export type { PagedResult } from "../hr/hr.types";

export type InsurancePricingMethod = "Fixed" | "Rate";

export interface InsuranceCompanyRequest {
  companyCode: string;
  companyName: string;
  hotline?: string | null;
  email?: string | null;
  address?: string | null;
  website?: string | null;
  claimHotline?: string | null;
  claimUrl?: string | null;
  logo?: File | null;
  isActive: boolean;
}

export interface InsuranceCompanyViewModel {
  companyID: number;
  companyCode: string;
  companyName: string;
  hotline?: string | null;
  email?: string | null;
  address?: string | null;
  logoPath?: string | null;
  website?: string | null;
  claimHotline?: string | null;
  claimUrl?: string | null;
  isActive: boolean;
}

export interface InsurancePackageRequest {
  companyID: number;
  packageCode: string;
  packageName: string;
  packageType: string;
  description?: string | null;
  coverageAmount: number;
  basePremium: number;
  duration_months: number;
  pricingMethod: InsurancePricingMethod | string;
  premiumRatePct?: number | null;
  minPremium?: number | null;
  commissionRatePct: number;
  isCompulsory: boolean;
  isActive: boolean;
}

export interface InsurancePackageViewModel {
  packageID: number;
  companyID: number;
  companyName?: string | null;
  packageCode: string;
  packageName: string;
  packageType: string;
  description?: string | null;
  coverageAmount: number;
  basePremium: number;
  duration_months: number;
  pricingMethod: InsurancePricingMethod | string;
  premiumRatePct?: number | null;
  minPremium?: number | null;
  isCompulsory: boolean;
  commissionRatePct?: number | null;
  isActive: boolean;
}

export interface InsuranceQuoteRequest {
  packageID: number;
  vehicleValue?: number | null;
}

export interface InsuranceQuoteViewModel {
  packageID: number;
  packageName: string;
  pricingMethod: InsurancePricingMethod | string;
  vehicleValue?: number | null;
  premium: number;
  coverageAmount: number;
  duration_months: number;
}

export interface InsurancePolicyViewModel {
  policyID: number;
  policyNumber: string;
  insurerPolicyNumber?: string | null;
  customerVehicleID: number;
  vehicleInfo?: string | null;
  vehicleValue?: number | null;
  packageID: number;
  packageName?: string | null;
  packageType?: string | null;
  isCompulsory?: boolean;
  companyName?: string | null;
  companyClaimHotline?: string | null;
  companyClaimUrl?: string | null;
  userID: string;
  ownerFullName?: string | null;
  startDate: string;
  endDate: string;
  premiumAmount: number;
  paymentStatus: string;
  status: string;
  effectiveStatus: string;
  paymentUrl?: string | null;
  paidConfirmedAt?: string | null;
  issuedAt?: string | null;
  issuedByStaffName?: string | null;
  cancelReason?: string | null;
  documentPath?: string | null;
  documentUrl?: string | null;
  soldByStaffID?: number | null;
  soldByStaffName?: string | null;
  /** Chi nhánh phụ trách hợp đồng (QĐ-02 Q4). */
  locationID?: number | null;
  locationName?: string | null;
  commissionAmount?: number | null;
  commissionStatus?: string | null;
  createdDate: string;
  daysToExpire: number;
}

export interface InsurancePolicyRequest {
  customerVehicleID: number;
  packageID: number;
  startDate: string;
  vehicleValue?: number | null;
  userID?: string | null;
  /** QĐ-02 Q4: chi nhánh phụ trách; khách bắt buộc chọn, nhân viên tạo hộ thì server lấy chi nhánh của nhân viên. */
  locationID?: number | null;
}

export interface InsurancePolicyCreateResult {
  policyID: number;
  policyNumber: string;
  premiumAmount: number;
  status: string;
}

export interface InsurancePaymentLinkRequest {
  paymentUrl: string;
}

export interface InsuranceIssueRequest {
  insurerPolicyNumber: string;
  document?: File | null;
  finalPremium?: number | null;
}

export interface InsuranceReasonRequest {
  reason: string;
}

export type PolicyListResult = PagedResult<InsurancePolicyViewModel>;

// ── Insurance Claims ──────────────────────────────────────────────────────────

export type InsuranceClaimOutcome =
  | "Approved"
  | "PartiallyApproved"
  | "Rejected";

export interface InsuranceClaimRequest {
  policyID: number;
  incidentDate: string;
  description: string;
  claimAmount: number;
  workOrderID?: number | null;
}

export interface InsuranceClaimForwardRequest {
  insurerClaimNumber: string;
  notes?: string | null;
}

export interface InsuranceClaimStatusRequest {
  status: "InsurerProcessing" | "Closed";
  insurerOutcome?: InsuranceClaimOutcome | null;
  insurerSettledAmount?: number | null;
  notes?: string | null;
}

export interface InsuranceClaimViewModel {
  claimID: number;
  claimNumber: string;
  policyID: number;
  policyNumber?: string | null;
  insurerPolicyNumber?: string | null;
  companyName?: string | null;
  companyClaimHotline?: string | null;
  companyClaimUrl?: string | null;
  workOrderID?: number | null;
  workOrderNumber?: string | null;
  incidentDate: string;
  reportedDate: string;
  description: string;
  claimAmount: number;
  status: string;
  insurerClaimNumber?: string | null;
  forwardedAt?: string | null;
  insurerOutcome?: string | null;
  insurerSettledAmount?: number | null;
  closedAt?: string | null;
  notes?: string | null;
  createdDate: string;
}

export type ClaimListResult = PagedResult<InsuranceClaimViewModel>;
