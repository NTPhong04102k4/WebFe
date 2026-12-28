import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { compressImage } from "@soldcars/shared/common/utils/compressImage";
import { workOrderPhotoApi, type WorkOrderPhotoKind } from "@soldcars/shared/services/api/functions/workshop/workOrderPhoto.api";

export const workOrderPhotoKeys = {
  photos: (id: number) => ["workshop", "work-order-photos", id] as const,
};

/** URL ảnh hết hạn sau 15 phút: làm mới trước hạn. */
export function useWorkOrderPhotos(workOrderId: number | null) {
  return useQuery({
    queryKey: workOrderPhotoKeys.photos(workOrderId ?? 0),
    queryFn: () => workOrderPhotoApi.list(workOrderId!),
    enabled: !!workOrderId,
    staleTime: 60_000,
    refetchInterval: 10 * 60_000,
  });
}

/** Nén ở trình duyệt (~150 KB, ≤ 1600 px) rồi tải lên. */
export function useUploadWorkOrderPhoto(workOrderId: number) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (v: { kind: WorkOrderPhotoKind; file: File }) =>
      workOrderPhotoApi.upload(workOrderId, v.kind, await compressImage(v.file)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: workOrderPhotoKeys.photos(workOrderId) });
      qc.invalidateQueries({ queryKey: ["workshop"] });
    },
  });
}
