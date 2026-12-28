import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { staffNotificationApi } from "@soldcars/shared/services/api/functions/staffNotification/staffNotification.api";
import type { StaffNotificationCategory } from "@soldcars/shared/services/api/functions/staffNotification/staffNotification.types";

export const staffNotificationKeys = {
  all: ["staff-notifications"] as const,
  counts: () => [...staffNotificationKeys.all, "counts"] as const,
  list: (category?: StaffNotificationCategory) => [...staffNotificationKeys.all, "list", category ?? "all"] as const,
};

/** Số cần chú ý trên chuông. Realtime qua SignalR; vẫn hỏi lại mỗi 60 giây phòng khi mất kết nối. */
export function useStaffNotificationCounts(enabled = true) {
  return useQuery({
    queryKey: staffNotificationKeys.counts(),
    queryFn: ({ signal }) => staffNotificationApi.counts({ signal }),
    enabled,
    refetchInterval: 60_000,
    staleTime: 15_000,
  });
}

export function useStaffNotifications(category: StaffNotificationCategory | undefined, enabled = true) {
  return useQuery({
    queryKey: staffNotificationKeys.list(category),
    queryFn: ({ signal }) => staffNotificationApi.list({ category, page: 1, pageSize: 30 }, { signal }),
    enabled,
    staleTime: 15_000,
  });
}

export function useStaffNotificationMutations() {
  const qc = useQueryClient();
  const refresh = () => qc.invalidateQueries({ queryKey: staffNotificationKeys.all });
  return {
    markRead: useMutation({ mutationFn: (id: number) => staffNotificationApi.markRead(id), onSuccess: refresh }),
    markAllRead: useMutation({ mutationFn: (category?: StaffNotificationCategory) => staffNotificationApi.markAllRead(category), onSuccess: refresh }),
  };
}
