import { useRef, useState } from "react";
import { Camera, CheckCircle2, ImagePlus } from "lucide-react";
import { notify } from "@ntphong04102k4/core-sdk";

import { useUploadWorkOrderPhoto, useWorkOrderPhotos } from "@soldcars/shared/query/workshop/useWorkOrderPhotoQueries";
import {
  INTAKE_PHOTO_KINDS,
  type WorkOrderPhotoKind,
  type WorkOrderPhotoViewModel,
} from "@soldcars/shared/services/api/functions/workshop/workOrderPhoto.api";

import { getErrorMessage } from "../workshopUi";

/**
 * Ảnh xưởng (QĐ-39): 5 ảnh nhận xe bắt buộc trước khi bắt đầu sửa (chỉ tải/thay khi phiếu còn "Mở"),
 * ảnh tiến độ tuỳ chọn. Ảnh được nén ở trình duyệt (~150 KB); server kiểm lại và lưu riêng tư.
 */
export function WorkOrderPhotos({ workOrderId, status }: { workOrderId: number; status: string }) {
  const photos = useWorkOrderPhotos(workOrderId);
  const upload = useUploadWorkOrderPhoto(workOrderId);
  const inputRef = useRef<HTMLInputElement>(null);
  const [pendingKind, setPendingKind] = useState<WorkOrderPhotoKind | null>(null);

  const intakeOpen = status === "Open";
  const progressOpen = ["Open", "InProgress", "WaitingParts", "QualityCheck"].includes(status);
  const byKind = (k: WorkOrderPhotoKind) => photos.data?.photos.find((p) => p.kind === k);
  const progress = photos.data?.photos.filter((p) => p.kind === "Progress") ?? [];
  const missing = photos.data?.missingIntake ?? [];

  const pick = (kind: WorkOrderPhotoKind) => {
    setPendingKind(kind);
    inputRef.current?.click();
  };

  const onFile = async (file: File | undefined) => {
    if (!file || !pendingKind) return;
    try {
      const r = await upload.mutateAsync({ kind: pendingKind, file });
      notify.success(r.message ?? "Đã tải ảnh");
    } catch (e) {
      notify.error(getErrorMessage(e, "Không tải được ảnh"));
    } finally {
      setPendingKind(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const Thumb = ({ photo, label }: { photo?: WorkOrderPhotoViewModel; label: string }) =>
    photo ? (
      <a href={photo.url} target="_blank" rel="noreferrer" className="block">
        <img src={photo.url} alt={label} className="h-24 w-full rounded-md object-cover" loading="lazy" />
      </a>
    ) : (
      <div className="flex h-24 w-full items-center justify-center rounded-md border-2 border-dashed border-slate-300 text-xs text-slate-500 dark:border-slate-600">
        Chưa có ảnh
      </div>
    );

  return (
    <section className="space-y-3">
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" capture="environment" className="hidden"
        onChange={(e) => onFile(e.target.files?.[0])} />

      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Ảnh nhận xe (bắt buộc 5 ảnh)</h3>
        {missing.length === 0 ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-300"><CheckCircle2 className="h-4 w-4" /> Đủ ảnh, bắt đầu sửa được</span>
        ) : (
          <span className="text-xs font-medium text-red-600 dark:text-red-300">Còn thiếu {missing.length} ảnh</span>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {INTAKE_PHOTO_KINDS.map(({ kind, label }) => {
          const photo = byKind(kind);
          return (
            <div key={kind} className="space-y-1">
              <Thumb photo={photo} label={label} />
              <div className="flex items-center justify-between gap-1">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-200">{label}</span>
                {intakeOpen && (
                  <button type="button" disabled={upload.isPending}
                    className="inline-flex items-center gap-0.5 text-xs font-medium text-blue-600 hover:underline disabled:opacity-50 dark:text-blue-300"
                    onClick={() => pick(kind)} aria-label={`${photo ? "Chụp lại" : "Chụp"} ảnh ${label}`}>
                    <Camera className="h-3.5 w-3.5" /> {photo ? "Chụp lại" : "Chụp"}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      {!intakeOpen && <p className="text-xs text-slate-500">Phiếu đã bắt đầu sửa: ảnh nhận xe được giữ nguyên làm bằng chứng hiện trạng.</p>}

      <div className="flex items-center justify-between pt-2">
        <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Ảnh tiến độ ({progress.length})</h3>
        {progressOpen && (
          <button type="button" disabled={upload.isPending}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-800"
            onClick={() => pick("Progress")}>
            <ImagePlus className="h-4 w-4" /> Thêm ảnh tiến độ
          </button>
        )}
      </div>
      {progress.length > 0 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {progress.map((p) => <Thumb key={p.photoID} photo={p} label="Ảnh tiến độ" />)}
        </div>
      )}
      {upload.isPending && <p className="text-xs text-slate-500">Đang nén và tải ảnh…</p>}
    </section>
  );
}
