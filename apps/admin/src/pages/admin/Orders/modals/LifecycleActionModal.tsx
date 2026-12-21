import { useEffect, useState } from "react";
import { Check, X } from "lucide-react";
import { notify, Modal } from "@ntphong04102k4/core-sdk";
import {
  useOrderLifecycleAction,
  type OrderLifecycleAction,
} from "@soldcars/shared/query/order/useOrderQueries";

/** Nội dung từng thao tác: tiêu đề, mô tả hậu quả, lý do có bắt buộc không. */
const ACTION_COPY: Record<
  OrderLifecycleAction,
  { title: string; description: string; confirm: string; success: string; reasonRequired: boolean; tone: string }
> = {
  approve: {
    title: "Duyệt đơn",
    description:
      "Xác nhận đã gọi điện/nhắn tin với khách và khách đồng ý mua. Đơn chuyển sang Đã duyệt, khách có 7 ngày để chọn lịch xem xe.",
    confirm: "Duyệt đơn",
    success: "Đã duyệt đơn",
    reasonRequired: false,
    tone: "bg-blue-600 hover:bg-blue-700",
  },
  reject: {
    title: "Từ chối đơn",
    description:
      "Chỉ áp dụng cho đơn chưa có khoản thanh toán nào. Đơn bị huỷ và xe được trả về trạng thái sẵn sàng bán.",
    confirm: "Từ chối đơn",
    success: "Đã từ chối đơn",
    reasonRequired: true,
    tone: "bg-red-600 hover:bg-red-700",
  },
  viewed: {
    title: "Xác nhận khách đã xem xe",
    description:
      "Khách đã xem hoặc lái thử xe. Từ bước này khách mới nhận được thông tin đặt cọc và có 7 ngày để cọc.",
    confirm: "Xác nhận đã xem",
    success: "Đã ghi nhận khách xem xe",
    reasonRequired: false,
    tone: "bg-indigo-600 hover:bg-indigo-700",
  },
  extendHold: {
    title: "Gia hạn giữ xe",
    description:
      "Cộng thêm 7 ngày làm việc vào hạn giữ xe. Mỗi đơn được gia hạn tối đa 2 lần, bắt buộc ghi lý do (ví dụ: ngân hàng đang duyệt hồ sơ vay).",
    confirm: "Gia hạn",
    success: "Đã gia hạn giữ xe",
    reasonRequired: true,
    tone: "bg-amber-600 hover:bg-amber-700",
  },
};

type Props = {
  open: boolean;
  orderNumber: string;
  action: OrderLifecycleAction | null;
  onClose: () => void;
};

export function LifecycleActionModal({ open, orderNumber, action, onClose }: Props) {
  const [reason, setReason] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const mutation = useOrderLifecycleAction(orderNumber);

  useEffect(() => {
    if (!open) return;
    setReason("");
    setSubmitted(false);
  }, [open, action]);

  if (!action) return null;
  const copy = ACTION_COPY[action];
  const trimmed = reason.trim();
  const reasonError =
    submitted && copy.reasonRequired && !trimmed ? "Vui lòng nhập lý do" : undefined;

  const handleSubmit = () => {
    setSubmitted(true);
    if (copy.reasonRequired && !trimmed) return;
    mutation.mutate(
      { action, body: trimmed ? { reason: trimmed } : {} },
      {
        onSuccess: (res) => {
          if (res && res.success === false) return;
          notify.success(copy.success);
          onClose();
        },
      }
    );
  };

  return (
    <Modal
      open={open}
      title={copy.title}
      onClose={onClose}
      size="sm"
      footer={
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={mutation.isPending}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
            <span>Huỷ</span>
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={mutation.isPending}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-50 ${copy.tone}`}
          >
            <Check className="h-4 w-4" />
            <span>{mutation.isPending ? "Đang xử lý..." : copy.confirm}</span>
          </button>
        </div>
      }
    >
      <div className="space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">{copy.description}</p>
        <div className="space-y-1">
          <label htmlFor="lifecycle-reason" className="block text-sm font-medium text-slate-800 dark:text-slate-100">
            {copy.reasonRequired ? "Lý do (bắt buộc)" : "Ghi chú (tuỳ chọn)"}
          </label>
          <textarea
            id="lifecycle-reason"
            value={reason}
            onChange={(e) => setReason(e.target.value.slice(0, 500))}
            rows={3}
            placeholder={copy.reasonRequired ? "Nhập lý do..." : "Nội dung đã trao đổi với khách..."}
            className="w-full resize-none rounded-lg border-2 border-slate-400 bg-white px-3 py-2 text-sm text-slate-800 placeholder:text-slate-500 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/25 dark:border-slate-500 dark:bg-slate-900 dark:text-slate-100 dark:placeholder:text-slate-400"
          />
          <div className="flex justify-between text-xs">
            <span className="text-red-600 dark:text-red-400">{reasonError}</span>
            <span className="text-slate-400">{reason.length}/500</span>
          </div>
        </div>
      </div>
    </Modal>
  );
}
