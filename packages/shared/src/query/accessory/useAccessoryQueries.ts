import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { LIST_STALE_MS } from "@soldcars/shared/query/queryClient";
import { accessoryRouteFn } from "@soldcars/shared/services/api/functions/accessories/accessory/Routes.Fn";
import type {
  AccessoryPagingRequest,
  AccessoryRequestCreate,
  AccessoryRequestUpdate,
} from "@soldcars/shared/shared/types/Request/accessories/accessory";
import { accessoryKeys } from "./keys";

export function useAccessoryList(params: AccessoryPagingRequest) {
  return useQuery({
    queryKey: accessoryKeys.list(params),
    queryFn: () => accessoryRouteFn.getPaged(params),
    staleTime: LIST_STALE_MS,
  });
}

export function useAccessoryDetail(id: number | null) {
  return useQuery({
    queryKey: id != null ? accessoryKeys.detail(id) : ["accessories", "detail", "none"],
    queryFn: ({ signal }) => {
      if (!id) throw new Error("Accessory ID is required");
      return accessoryRouteFn.getDetail(id, { signal });
    },
    enabled: id != null,
    staleTime: LIST_STALE_MS,
  });
}

/** Admin/SuperAdmin: phụ kiện đã ngừng bán. Chỉ bật khi `enabled` (tab đang mở, người dùng là admin). */
export function useInactiveAccessories(page: number, pageSize: number, enabled: boolean) {
  return useQuery({
    queryKey: accessoryKeys.inactive(page, pageSize),
    queryFn: ({ signal }) => accessoryRouteFn.getInactive(page, pageSize, { signal }),
    enabled,
    staleTime: LIST_STALE_MS,
  });
}

export function useAccessoryMutations() {
  const qc = useQueryClient();
  const invalidate = () => qc.invalidateQueries({ queryKey: accessoryKeys.all });

  return {
    createAccessory: useMutation({
      mutationFn: (body: AccessoryRequestCreate) => accessoryRouteFn.create(body),
      onSuccess: invalidate,
    }),
    updateAccessory: useMutation({
      mutationFn: ({ id, body }: { id: number; body: AccessoryRequestUpdate }) =>
        accessoryRouteFn.update(id, body),
      onSuccess: invalidate,
    }),
    deleteAccessory: useMutation({
      mutationFn: (id: number) => accessoryRouteFn.delete(id),
      onSuccess: invalidate,
    }),
    // Làm mới cả danh sách đang bán lẫn danh sách đã ngừng bán (cùng prefix accessoryKeys.all).
    restoreAccessory: useMutation({
      mutationFn: (id: number) => accessoryRouteFn.changeStatus(id, true),
      onSuccess: invalidate,
    }),
  };
}
