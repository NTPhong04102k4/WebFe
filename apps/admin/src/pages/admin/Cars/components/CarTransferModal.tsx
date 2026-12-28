import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowRightLeft, X } from "lucide-react";

import { LoadingSpinner, Modal, notify, Select, type SelectOption } from "@ntphong04102k4/core-sdk";
import { carTransferApi } from "@soldcars/shared/services/api/functions/Cars/carTransfer.api";
import type { CarResponseItem } from "@soldcars/shared/shared/types/Reponse/Car";

const dateTime = (iso: string) => new Date(iso).toLocaleString("vi-VN");

/**
 * QĐ-04 (c) + QĐ-37: điều chuyển xe sang showroom/kho khác, lý do bắt buộc, kèm lịch sử điều chuyển.
 * Server chặn khi xe có đơn chưa kết thúc hoặc đã bán và khi người làm không phải Trưởng phòng KD của cơ sở đang giữ xe/Admin.
 */
export function CarTransferModal({
  car,
  holdingLocationOptions,
  onClose,
}: {
  car: CarResponseItem;
  holdingLocationOptions: SelectOption[];
  onClose: () => void;
}) {
  const qc = useQueryClient();
  const [toLocationID, setToLocationID] = useState("");
  const [reason, setReason] = useState("");
  const history = useQuery({
    queryKey: ["car-transfers", car.carID],
    queryFn: () => carTransferApi.list(car.carID),
  });
  const mutation = useMutation({
    mutationFn: () => carTransferApi.transfer(car.carID, { toLocationID: Number(toLocationID), reason: reason.trim() }),
    onSuccess: () => {
      notify.success("Đã điều chuyển xe");
      qc.invalidateQueries({ queryKey: ["admin-cars"] });
      qc.invalidateQueries({ queryKey: ["car-transfers", car.carID] });
      onClose();
    },
  });

  const options = holdingLocationOptions.filter((o) => o.value !== String(car.locationID));
  const submit = () => {
    if (!toLocationID || !reason.trim()) {
      notify.info("Chọn nơi nhận và nhập lý do điều chuyển");
      return;
    }
    mutation.mutate();
  };

  return (
    <Modal
      open
      title={`Điều chuyển xe ${car.carName ?? ""}`}
      size="lg"
      onClose={onClose}
      footer={
        <div className="flex justify-end gap-2">
          <button type="button" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm" onClick={onClose}>
            <X className="h-4 w-4" /> Huỷ
          </button>
          <button
            type="button"
            disabled={mutation.isPending}
            onClick={submit}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-60"
          >
            <ArrowRightLeft className="h-4 w-4" /> {mutation.isPending ? "Đang điều chuyển..." : "Điều chuyển"}
          </button>
        </div>
      }
    >
      <div className="space-y-4">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Chỉ điều chuyển được khi xe chưa bán và không có đơn chưa kết thúc. Nơi nhận là showroom hoặc kho. Có hiệu lực ngay.
        </p>
        <Select
          label="Nơi nhận *"
          options={options}
          placeholder="Chọn showroom/kho"
          value={toLocationID}
          onChange={(e) => setToLocationID(e.target.value)}
        />
        <label className="block space-y-1">
          <span className="block text-sm font-medium text-slate-800 dark:text-slate-100">Lý do *</span>
          <textarea
            className="w-full rounded-lg border-2 border-slate-400 bg-white px-3 py-2 text-sm dark:border-slate-500 dark:bg-slate-900"
            rows={2}
            maxLength={500}
            value={reason}
            onChange={(e) => setReason(e.target.value)}
          />
        </label>

        <div>
          <h3 className="mb-2 text-sm font-semibold">Lịch sử điều chuyển</h3>
          {history.isLoading ? <LoadingSpinner size="sm" /> : (history.data ?? []).length === 0 ? (
            <p className="text-sm text-slate-500">Xe chưa được điều chuyển lần nào.</p>
          ) : (
            <table className="w-full text-sm">
              <thead className="text-left text-xs uppercase text-slate-500">
                <tr><th className="py-1">Thời điểm</th><th>Từ</th><th>Đến</th><th>Người làm</th><th>Lý do</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {(history.data ?? []).map((t) => (
                  <tr key={t.transferID}>
                    <td className="py-1">{dateTime(t.transferredAt)}</td>
                    <td>{t.fromLocationName ?? t.fromLocationID}</td>
                    <td>{t.toLocationName ?? t.toLocationID}</td>
                    <td>{t.transferredByName ?? "-"}</td>
                    <td>{t.reason ?? "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Modal>
  );
}
