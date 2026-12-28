import apiClient from "@soldcars/shared/services/api/axiosInstance";
import { API } from "../../endpoints";
import type { ApiRequestOptions } from "../../requestOptions";
import { withSignal } from "../../requestOptions";
import type { OperationResult } from "@soldcars/shared/services/types/common.types";
import type { StaffNotificationCategory, StaffNotificationCounts, StaffNotificationViewModel } from "./staffNotification.types";

const r = API.staffNotifications;

export const staffNotificationApi = {
  list: async (params: { category?: StaffNotificationCategory; unreadOnly?: boolean; page?: number; pageSize?: number }, options?: ApiRequestOptions) =>
    (await apiClient.get<{ data: StaffNotificationViewModel[]; totalCount: number }>(r.list, withSignal({ params }, options))).data,
  counts: async (options?: ApiRequestOptions) =>
    (await apiClient.get<OperationResult<StaffNotificationCounts>>(r.counts, withSignal({}, options))).data.data!,
  markRead: async (id: number) => (await apiClient.patch<OperationResult>(r.read(id))).data,
  markAllRead: async (category?: StaffNotificationCategory) =>
    (await apiClient.patch<OperationResult>(r.readAll, null, { params: { category } })).data,
};
