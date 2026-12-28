export type PolicyRequestField =
  | "customerVehicleID"
  | "packageID"
  | "startDate"
  | "vehicleValue"
  | "locationID";

export function validatePolicyRequest(
  f: {
    customerVehicleID: number;
    packageID: number;
    startDate: string;
    pricingMethod?: string | null;
    vehicleValue?: number | null;
    /** QĐ-02 Q4: chi nhánh phụ trách hợp đồng, khách chọn khi tự gửi yêu cầu. */
    locationID: number;
  },
  today: string
): Partial<Record<PolicyRequestField, string>> {
  const errors: Partial<Record<PolicyRequestField, string>> = {};

  if (!Number.isFinite(f.customerVehicleID) || f.customerVehicleID <= 0) {
    errors.customerVehicleID = "Vui lòng chọn xe.";
  }

  if (!Number.isFinite(f.packageID) || f.packageID <= 0) {
    errors.packageID = "Vui lòng chọn gói bảo hiểm.";
  }

  const startDate = f.startDate.trim();
  if (!startDate) {
    errors.startDate = "Vui lòng chọn ngày bắt đầu.";
  } else if (startDate < today) {
    errors.startDate = "Ngày bắt đầu không được trước hôm nay.";
  }

  if (
    f.pricingMethod === "Rate" &&
    !(typeof f.vehicleValue === "number" && Number.isFinite(f.vehicleValue) && f.vehicleValue > 0)
  ) {
    errors.vehicleValue = "Vui lòng nhập giá trị xe.";
  }

  if (!Number.isFinite(f.locationID) || f.locationID <= 0) {
    errors.locationID = "Vui lòng chọn chi nhánh phụ trách.";
  }

  return errors;
}

export type ClaimRequestField = "incidentDate" | "description" | "claimAmount";

export function validateClaimRequest(
  f: {
    incidentDate: string;
    description: string;
    claimAmount: number;
  },
  policy: { startDate: string; endDate: string },
  today: string
): Partial<Record<ClaimRequestField, string>> {
  const errors: Partial<Record<ClaimRequestField, string>> = {};

  const incidentDate = f.incidentDate.trim();
  if (!incidentDate) {
    errors.incidentDate = "Vui lòng chọn ngày xảy ra sự cố.";
  } else if (incidentDate > today) {
    errors.incidentDate = "Ngày xảy ra sự cố không được sau hôm nay.";
  } else if (
    (policy.startDate && incidentDate < policy.startDate) ||
    (policy.endDate && incidentDate > policy.endDate)
  ) {
    errors.incidentDate = "Ngày xảy ra sự cố nằm ngoài thời hạn hợp đồng.";
  }

  const desc = f.description.trim();
  if (!desc) {
    errors.description = "Vui lòng mô tả sự cố.";
  } else if (f.description.length > 2000) {
    errors.description = "Mô tả tối đa 2000 ký tự.";
  }

  if (!Number.isFinite(f.claimAmount) || f.claimAmount < 0) {
    errors.claimAmount = "Thiệt hại ước tính không được âm.";
  }

  return errors;
}
