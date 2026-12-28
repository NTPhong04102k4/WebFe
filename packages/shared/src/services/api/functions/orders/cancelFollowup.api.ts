import apiClient from "../..";
import { API } from "../../endpoints";
import type { OperationResult } from "@soldcars/shared/services/types/common.types";

/** QĐ-15/33 (chốt 29/12/2026): 4 kết quả gọi chăm sóc, ghi chú luôn bắt buộc. */
export type CancelFollowupOutcome = "Rebooked" | "NotBuying" | "Unreachable" | "Other";

export const CANCEL_FOLLOWUP_OUTCOMES: ReadonlyArray<{ value: CancelFollowupOutcome; label: string }> = [
  { value: "Rebooked", label: "Khách đặt lại" },
  { value: "NotBuying", label: "Khách không mua nữa" },
  { value: "Unreachable", label: "Không liên lạc được" },
  { value: "Other", label: "Khác" },
];

export type CancelFollowupStage = "Unclaimed" | "Claimed" | "Called" | "Overdue";

export const CANCEL_FOLLOWUP_STAGE_LABELS: Record<CancelFollowupStage, string> = {
  Unclaimed: "Chưa ai nhận",
  Claimed: "Đã nhận, chưa gọi",
  Called: "Đã gọi",
  Overdue: "Quá hạn chưa gọi",
};

export interface CancelFollowupCall {
  outcome: CancelFollowupOutcome;
  outcomeLabel: string;
  note: string;
  staffName?: string | null;
  calledAt: string;
}

export interface CancelFollowupItem {
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  locationID: number;
  locationName?: string | null;
  cancelledAt: string;
  cancelReason?: string | null;
  deadlineAt: string;
  stage: CancelFollowupStage;
  claimedBy?: number | null;
  claimedByName?: string | null;
  claimedAt?: string | null;
  firstCalledAt?: string | null;
  calledWithinDeadline: boolean;
  calls: CancelFollowupCall[];
}

export interface CancelFollowupCallRequest {
  outcome: CancelFollowupOutcome;
  note: string;
}

export const cancelFollowupApi = {
  list: async () => {
    const res = await apiClient.get<OperationResult<CancelFollowupItem[]>>(API.ordersPayment.cancelFollowups);
    return (res.data.data ?? []) as CancelFollowupItem[];
  },
  /** E-29: người đầu tiên nhận; người sau nhận 409 */
  claim: async (orderNumber: string) => {
    const res = await apiClient.post<OperationResult>(API.ordersPayment.cancelFollowupClaim(orderNumber), {});
    return res.data;
  },
  recordCall: async (orderNumber: string, body: CancelFollowupCallRequest) => {
    const res = await apiClient.post<OperationResult>(API.ordersPayment.cancelFollowupCalls(orderNumber), body);
    return res.data;
  },
};
