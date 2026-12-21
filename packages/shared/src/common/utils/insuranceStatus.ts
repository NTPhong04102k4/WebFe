import { formatCurrency } from "@soldcars/shared/common/utils/formatCurrency";

export function policyStatusLabel(s?: string | null): string {
  switch (s) {
    case "Requested":
      return "Chờ xử lý";
    case "AwaitingPayment":
      return "Chờ thanh toán cho hãng";
    case "Active":
      return "Đang hiệu lực";
    case "Expired":
      return "Hết hạn";
    case "Cancelled":
      return "Đã huỷ";
    case "Rejected":
      return "Hãng từ chối";
    default:
      return "Không xác định";
  }
}

export function claimStatusLabel(s?: string | null): string {
  switch (s) {
    case "Submitted":
      return "Đã gửi";
    case "ForwardedToInsurer":
      return "Đã chuyển hãng";
    case "InsurerProcessing":
      return "Hãng đang xử lý";
    case "Closed":
      return "Đã đóng";
    case "Cancelled":
      return "Đã huỷ";
    default:
      return "Không xác định";
  }
}

export function claimOutcomeLabel(s?: string | null): string {
  switch (s) {
    case "Approved":
      return "Hãng chấp thuận";
    case "PartiallyApproved":
      return "Chấp thuận một phần";
    case "Rejected":
      return "Hãng từ chối";
    default:
      return "";
  }
}

export function packageTypeLabel(s?: string | null): string {
  if (!s) return "";
  switch (s) {
    case "TNDS":
      return "TNDS bắt buộc";
    case "ThanVo":
      return "Vật chất thân vỏ";
    case "TaiNan":
      return "Tai nạn người ngồi trên xe";
    case "ToanDien":
      return "Toàn diện";
    default:
      return s;
  }
}

function formatRatePct(rate: number): string {
  return String(Number(rate)).replace(".", ",");
}

export function pricingDescription(p: {
  pricingMethod: string;
  basePremium: number;
  premiumRatePct?: number | null;
  minPremium?: number | null;
  duration_months: number;
}): string {
  if (p.pricingMethod === "Rate") {
    const rate = formatRatePct(p.premiumRatePct ?? 0);
    const minPart =
      p.minPremium != null && p.minPremium > 0
        ? `, tối thiểu ${formatCurrency(p.minPremium)}`
        : "";
    return `${rate}% giá trị xe${minPart}`;
  }
  return `${formatCurrency(p.basePremium)} / ${p.duration_months} tháng`;
}

export type PolicyStaffAction =
  | "paymentLink"
  | "issue"
  | "reject"
  | "cancel"
  | "commissionReceived";

export function policyStaffActions(
  status: string,
  commissionStatus?: string | null
): PolicyStaffAction[] {
  const actions: PolicyStaffAction[] = [];
  if (status === "Requested" || status === "AwaitingPayment") {
    actions.push("paymentLink", "issue", "reject", "cancel");
  } else if (status === "Active") {
    actions.push("cancel");
  }
  if (commissionStatus === "Pending") {
    actions.push("commissionReceived");
  }
  return actions;
}

export function canCustomerCancelPolicy(status: string): boolean {
  return status === "Requested" || status === "AwaitingPayment";
}

export function canCustomerCancelClaim(status: string): boolean {
  return status === "Submitted";
}

export function canFileClaim(effectiveStatus: string): boolean {
  return effectiveStatus === "Active";
}

export function claimStaffActions(status: string): ("forward" | "progress")[] {
  if (status === "Submitted") return ["forward"];
  if (status === "ForwardedToInsurer" || status === "InsurerProcessing") {
    return ["progress"];
  }
  return [];
}
