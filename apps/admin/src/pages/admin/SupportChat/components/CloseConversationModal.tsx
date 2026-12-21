import { Modal } from "@ntphong04102k4/core-sdk";
import { CheckCircle, Star, X } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  rating: number;
  onRatingChange: (v: number) => void;
  feedback: string;
  onFeedbackChange: (v: string) => void;
  onConfirm: () => void;
  loading: boolean;
}

export function CloseConversationModal({
  open, onClose, rating, onRatingChange, feedback, onFeedbackChange, onConfirm, loading,
}: Props) {
  return (
    <Modal
      open={open}
      title="Đóng cuộc hội thoại"
      onClose={onClose}
      size="sm"
      footer={
        <div className="flex gap-3">
          <button
            type="button"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
            <span>Huỷ</span>
          </button>
          <button
            type="button"
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-red-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-600 disabled:opacity-50 dark:hover:bg-red-400"
            disabled={loading}
            onClick={onConfirm}
          >
            <CheckCircle className="h-4 w-4" />
            <span>Xác nhận đóng</span>
          </button>
        </div>
      }
    >
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">Thêm ghi chú hoặc xếp hạng nếu cần.</p>
      <div className="mb-4">
        <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
          Chất lượng hỗ trợ (tuỳ chọn)
        </label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button key={star} onClick={() => onRatingChange(star)}>
              <Star className={`h-7 w-7 transition-colors ${star <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300 hover:text-amber-300"}`} />
            </button>
          ))}
        </div>
      </div>
      <textarea
        className="w-full rounded-xl border border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 px-3 py-2.5 text-sm focus:border-blue-500 focus:outline-none resize-none"
        rows={3}
        placeholder="Ghi chú về kết quả hỗ trợ..."
        value={feedback}
        onChange={(e) => onFeedbackChange(e.target.value)}
      />
    </Modal>
  );
}
