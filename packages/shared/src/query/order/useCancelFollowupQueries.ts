import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  cancelFollowupApi,
  type CancelFollowupCallRequest,
} from "@soldcars/shared/services/api/functions/orders/cancelFollowup.api";

const KEY = ["cancel-followups"] as const;

/** QĐ-15/33: danh sách khách tự huỷ cần chăm sóc; làm mới mỗi phút để thấy ai đã nhận. */
export function useCancelFollowups(enabled = true) {
  return useQuery({ queryKey: KEY, queryFn: cancelFollowupApi.list, enabled, refetchInterval: 60_000 });
}

export function useClaimCancelFollowup() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (orderNumber: string) => cancelFollowupApi.claim(orderNumber),
    // Thua E-29 (409) cũng làm mới để thấy ai đã nhận
    onSettled: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useRecordCancelFollowupCall() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ orderNumber, body }: { orderNumber: string; body: CancelFollowupCallRequest }) =>
      cancelFollowupApi.recordCall(orderNumber, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}
