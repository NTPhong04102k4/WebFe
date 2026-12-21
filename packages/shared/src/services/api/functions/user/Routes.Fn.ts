import api from "@soldcars/shared/services/api/axiosInstance";
import type { OperationResult } from "@soldcars/shared/services/types/common.types";
import type {
  PagedUsersResponse,
  UserListQuery,
  UserProfile,
} from "@soldcars/shared/shared/types/Reponse/auth/user";

import { userRoute } from "./Routes";

type AdminUsersPayload =
  | PagedUsersResponse
  | OperationResult<PagedUsersResponse>;

type UserDetailPayload = UserProfile | OperationResult<UserProfile>;

function unwrapOperationResult<T>(payload: T | OperationResult<T>): T {
  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as OperationResult<T>).data as T;
  }

  return payload as T;
}

function compactQuery(query: UserListQuery) {
  return Object.fromEntries(
    Object.entries(query).filter(
      ([, value]) => value !== undefined && value !== null && value !== "",
    ),
  );
}

function canUsePeriodAlias(query: UserListQuery) {
  return (
    !query.fromDate &&
    !query.toDate &&
    !query.search &&
    !query.email &&
    !query.username &&
    !query.phone &&
    query.isActive === undefined &&
    query.isLocked === undefined &&
    (query.sortBy === undefined || query.sortBy === "createdDate") &&
    (query.sortDir === undefined || query.sortDir === "desc")
  );
}

function resolveAdminUsersPath(query: UserListQuery) {
  if (!canUsePeriodAlias(query)) return userRoute.adminUsers;
  if (query.period === "7d") return userRoute.recent7Days;
  if (query.period === "30d") return userRoute.recent30Days;
  if (query.period === "all") return userRoute.allUsers;
  return userRoute.adminUsers;
}

export const userRouteFn = {
  getAdminUsers: async (query: UserListQuery) => {
    const path = resolveAdminUsersPath(query);
    const params =
      path === userRoute.adminUsers
        ? compactQuery(query)
        : compactQuery({ page: query.page, pageSize: query.pageSize });

    const response = await api.get<AdminUsersPayload>(path, { params });
    return unwrapOperationResult(response.data);
  },
  getUserByKey: async (gmailOrUserName: string) => {
    const response = await api.get<UserDetailPayload>(
      userRoute.detailByKey(gmailOrUserName),
    );
    return unwrapOperationResult(response.data);
  },
  registerFcmToken: async (token: string) => {
    await api.patch(userRoute.fcmToken, { token: token }, {
      suppressErrorToast: true,
    } as object);
  },
  setUserLocked: async (userId: string, isLocked: boolean) => {
    const response = await api.patch<OperationResult>(userRoute.lock(userId), { isLocked });
    return response.data;
  },
  sendContactMessage: async (data: { subject: string; message: string }) => {
    const response = await api.post<OperationResult>(
      userRoute.sendGmailMessage,
      data,
    );
    return response.data;
  },
};
