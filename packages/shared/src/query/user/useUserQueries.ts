import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { SEARCH_STALE_MS } from "@soldcars/shared/query/queryClient";
import { userRouteFn } from "@soldcars/shared/services/api/functions/user/Routes.Fn";
import type { UserListQuery } from "@soldcars/shared/shared/types/Reponse/auth/user";

import { userKeys } from "./keys";

export function useAdminUsers(query: UserListQuery) {
  return useQuery({
    queryKey: userKeys.adminList(query),
    queryFn: () => userRouteFn.getAdminUsers(query),
    staleTime: SEARCH_STALE_MS,
    placeholderData: keepPreviousData,
    retry: false,
  });
}

export function useUserDetail(gmailOrUserName: string | null) {
  return useQuery({
    queryKey: gmailOrUserName ? userKeys.detail(gmailOrUserName) : userKeys.detail(""),
    queryFn: () => userRouteFn.getUserByKey(gmailOrUserName!),
    enabled: Boolean(gmailOrUserName),
  });
}

export function useSendContactMutation() {
  return useMutation({
    mutationFn: (data: { subject: string; message: string }) =>
      userRouteFn.sendContactMessage(data),
  });
}


/** Admin khoá/mở khoá tài khoản khách; làm mới danh sách người dùng sau khi đổi. */
export function useSetUserLocked() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ userId, isLocked }: { userId: string; isLocked: boolean }) =>
      userRouteFn.setUserLocked(userId, isLocked),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: userKeys.adminLists() });
    },
  });
}
