import apiClient from "@soldcars/shared/services/api/axiosInstance";
import { API } from "../../endpoints";
import type { OperationResult } from "@soldcars/shared/services/types/common.types";
import { postIdempotent } from "../../idempotency";

/** Ảnh phiếu sửa (QĐ-39). */
export type WorkOrderPhotoKind = "Front" | "Rear" | "Left" | "Right" | "Odometer" | "Progress";

export const INTAKE_PHOTO_KINDS: { kind: WorkOrderPhotoKind; label: string }[] = [
  { kind: "Front", label: "Phía trước" },
  { kind: "Rear", label: "Phía sau" },
  { kind: "Left", label: "Bên trái" },
  { kind: "Right", label: "Bên phải" },
  { kind: "Odometer", label: "Bảng ODO / táp-lô" },
];

export interface WorkOrderPhotoViewModel {
  photoID: number;
  kind: WorkOrderPhotoKind;
  kindLabel: string;
  /** URL ký, hết hạn sau 15 phút. */
  url: string;
  sizeBytes: number;
  uploadedAt: string;
  uploadedByName?: string | null;
}

export interface WorkOrderPhotoSet {
  photos: WorkOrderPhotoViewModel[];
  missingIntake: WorkOrderPhotoKind[];
}

export const workOrderPhotoApi = {
  list: async (workOrderId: number) =>
    (await apiClient.get<OperationResult<WorkOrderPhotoSet>>(API.workshop.workOrderPhotos(workOrderId))).data.data!,
  upload: async (workOrderId: number, kind: WorkOrderPhotoKind, file: File) => {
    const form = new FormData();
    form.append("Kind", kind);
    form.append("File", file);
    // FormData không so được theo nội dung: chữ ký = phiếu + loại ảnh + tên, kích thước, thời điểm sửa của file
    const signature = `${API.workshop.workOrderPhotos(workOrderId)}|${kind}|${file.name}|${file.size}|${file.lastModified}`;
    return (await postIdempotent<OperationResult<{ photoID: number; missingIntake: WorkOrderPhotoKind[] }>>(
      API.workshop.workOrderPhotos(workOrderId), form, undefined, signature)).data;
  },
};
