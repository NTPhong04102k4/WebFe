import { useEffect, useState } from "react";
import { Save, X } from "lucide-react";
import { notify, Select, type SelectOption, Modal } from "@ntphong04102k4/core-sdk";
import { useUpdateOrderStatus } from "@soldcars/shared/query/order/useOrderQueries";

const ORDER_STATUSES = ["Pending", "Processing", "Completed", "Cancelled"] as const;
type OrderStatus = (typeof ORDER_STATUSES)[number];

const STATUS_OPTIONS: SelectOption[] = [
  { value: "Pending", label: "Chờ xử lý" },
  { value: "Processing", label: "Đang xử lý" },
  { value: "Completed", label: "Hoàn thành" },
  { value: "Cancelled", label: "Đã huỷ" },
];

type Props = {
  open: boolean;
  /** Backend tra cuu don theo orderNumber, khong phai id tuan tu. */
  orderNumber: string;
  currentStatus: string;
  onClose: () => void;
};

export function UpdateStatusModal({ open, orderNumber, currentStatus, onClose }: Props) {
  const [status, setStatus] = useState<OrderStatus>(
    ORDER_STATUSES.includes(currentStatus as OrderStatus)
      ? (currentStatus as OrderStatus)
      : "Pending"
  );
  const [notes, setNotes] = useState("");
  const updateStatus = useUpdateOrderStatus();

  useEffect(() => {
    if (!open) return;
    setStatus(
      ORDER_STATUSES.includes(currentStatus as OrderStatus)
        ? (currentStatus as OrderStatus)
        : "Pending"
    );
    setNotes("");
  }, [open, orderNumber, currentStatus]);

  const handleSubmit = () => {
    updateStatus.mutate(
      { orderNumber, status, notes: notes.trim() || undefined },
      {
        onSuccess: () => {
          notify.success("Cập nhật trạng thái thành công");
          onClose();
        },
      }
    );
  };

  return (
    <Modal
      open={open}
      title="Cập nhật trạng thái đơn hàng"
      onClose={onClose}
      size="sm"
      footer={
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={updateStatus.isPending}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
            <span>Huỷ</span>
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={updateStatus.isPending}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            <span>{updateStatus.isPending ? "Đang lưu..." : "Lưu"}</span>
          </button>
        </div>
      }
    >
      <div className="space-y-3">
        <Select
          label="Trạng thái"
          options={STATUS_OPTIONS}
          value={status}
          onChange={(e) => setStatus(e.target.value as OrderStatus)}
        />
        <div className="space-y-1">
          <label className="block text-sm font-medium text-slate-800 dark:text-slate-100">
            Ghi chú (tuỳ chọn)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={3}
            placeholder="Nhập ghi chú cho lần cập nhật này..."
            className="w-full resize-none rounded-lg border-2 border-slate-400 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-500 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/25 dark:border-slate-500 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-400"
          />
        </div>
      </div>
    </Modal>
  );
}
