import { useState } from "react";
import { PhoneCall, Hand, X, Save } from "lucide-react";

import { LoadingSpinner, Modal, notify } from "@ntphong04102k4/core-sdk";
import {
  useCancelFollowups,
  useClaimCancelFollowup,
  useRecordCancelFollowupCall,
} from "@soldcars/shared/query/order/useCancelFollowupQueries";
import {
  CANCEL_FOLLOWUP_OUTCOMES,
  CANCEL_FOLLOWUP_STAGE_LABELS,
  type CancelFollowupItem,
  type CancelFollowupOutcome,
} from "@soldcars/shared/services/api/functions/orders/cancelFollowup.api";
import { useAuthStore } from "@soldcars/shared/stores/authStore";

import { ActionButton, Badge, PageHeader } from "../../Workshop/workshopUi";

const dt = (iso?: string | null) => (iso ? new Date(iso).toLocaleString("vi-VN") : "-");
const tone = (stage: CancelFollowupItem["stage"]) =>
  stage === "Called" ? "green" : stage === "Overdue" ? "red" : stage === "Claimed" ? "blue" : "amber";

/**
 * QĐ-15 + QĐ-33: khách tự huỷ đơn xe. Sales/Trưởng phòng KD bấm "Nhận xử lý" (người đầu tiên nhận, người sau báo
 * đã có người nhận), gọi lại trong 2 giờ làm việc và ghi kết quả. Kết quả chỉ thêm, không sửa.
 */
export default function CancelFollowupsPage() {
  const role = useAuthStore((s) => s.user?.role);
  const staffId = useAuthStore((s) => s.user?.id ?? 0); // user.id = StaffID với tài khoản nhân viên
  const { data = [], isLoading } = useCancelFollowups();
  const claim = useClaimCancelFollowup();
  const record = useRecordCancelFollowupCall();
  const [callFor, setCallFor] = useState<CancelFollowupItem | null>(null);
  const [outcome, setOutcome] = useState<CancelFollowupOutcome | "">("");
  const [note, setNote] = useState("");

  const doClaim = async (item: CancelFollowupItem) => {
    try {
      await claim.mutateAsync(item.orderNumber);
      notify.success("Bạn đã nhận xử lý. Hãy gọi lại khách và ghi kết quả.");
    } catch {
      // interceptor đã hiện thông báo (ví dụ: đã có người nhận)
    }
  };

  const saveCall = async () => {
    if (!callFor) return;
    if (!outcome || !note.trim()) {
      notify.info("Chọn kết quả và nhập ghi chú");
      return;
    }
    try {
      await record.mutateAsync({ orderNumber: callFor.orderNumber, body: { outcome, note: note.trim() } });
      notify.success("Đã ghi kết quả cuộc gọi");
      setCallFor(null);
      setOutcome("");
      setNote("");
    } catch {
      // interceptor đã hiện lỗi
    }
  };

  const mayRecord = (item: CancelFollowupItem) =>
    !!item.claimedBy && (item.claimedBy === staffId || role === "SalesManager");

  return (
    <div>
      <PageHeader
        title="Khách tự huỷ đơn xe"
        description="Nhận xử lý, gọi lại khách trong 2 giờ làm việc (theo giờ mở cửa chi nhánh, bỏ qua ngày nghỉ toàn chuỗi) và ghi kết quả."
      />
      {isLoading ? (
        <div className="flex justify-center py-12"><LoadingSpinner size="lg" /></div>
      ) : data.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-900">
          Không có đơn khách tự huỷ nào cần chăm sóc.
        </p>
      ) : (
        <div className="space-y-3">
          {data.map((item) => (
            <div key={item.orderNumber} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="font-semibold">
                    {item.orderNumber} · {item.customerName} · <a className="underline" href={`tel:${item.customerPhone}`}>{item.customerPhone}</a>
                  </div>
                  <div className="text-xs text-slate-500">
                    {item.locationName ?? `Chi nhánh #${item.locationID}`} · huỷ lúc {dt(item.cancelledAt)} · hạn gọi lại {dt(item.deadlineAt)}
                  </div>
                  {item.cancelReason ? <div className="mt-1 text-sm">Lý do khách nêu: {item.cancelReason}</div> : null}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone={tone(item.stage)}>{CANCEL_FOLLOWUP_STAGE_LABELS[item.stage]}</Badge>
                  {item.claimedByName ? <span className="text-xs text-slate-600">Người nhận: {item.claimedByName}</span> : null}
                  {!item.claimedBy ? (
                    <ActionButton variant="primary" onClick={() => doClaim(item)} disabled={claim.isPending}>
                      <Hand className="mr-1.5 h-4 w-4" /> Nhận xử lý
                    </ActionButton>
                  ) : null}
                  {mayRecord(item) ? (
                    <ActionButton onClick={() => setCallFor(item)}>
                      <PhoneCall className="mr-1.5 h-4 w-4" /> Ghi kết quả gọi
                    </ActionButton>
                  ) : null}
                </div>
              </div>
              {item.calls.length > 0 ? (
                <ul className="mt-3 space-y-1 border-t border-slate-100 pt-2 text-sm dark:border-slate-700">
                  {item.calls.map((c, i) => (
                    <li key={i}>
                      {dt(c.calledAt)} · {c.staffName ?? "-"} · <strong>{c.outcomeLabel}</strong> — {c.note}
                    </li>
                  ))}
                  <li className="text-xs text-slate-500">
                    {item.calledWithinDeadline ? "Đã gọi lại trong hạn." : "Lần gọi đầu sau hạn 2 giờ làm việc."}
                  </li>
                </ul>
              ) : null}
            </div>
          ))}
        </div>
      )}

      <Modal
        open={callFor !== null}
        onClose={() => setCallFor(null)}
        title={`Kết quả gọi lại · ${callFor?.orderNumber ?? ""}`}
        footer={
          <div className="flex justify-end gap-2">
            <ActionButton onClick={() => setCallFor(null)}><X className="mr-1.5 h-4 w-4" /> Huỷ</ActionButton>
            <ActionButton variant="primary" onClick={saveCall} disabled={record.isPending}><Save className="mr-1.5 h-4 w-4" /> Lưu</ActionButton>
          </div>
        }
      >
        <div className="space-y-3">
          <label className="block space-y-1">
            <span className="block text-sm font-medium">Kết quả *</span>
            <select
              className="w-full rounded-lg border-2 border-slate-400 bg-white px-3 py-2 text-sm dark:border-slate-500 dark:bg-slate-900"
              value={outcome}
              onChange={(e) => setOutcome(e.target.value as CancelFollowupOutcome | "")}
            >
              <option value="">Chọn kết quả</option>
              {CANCEL_FOLLOWUP_OUTCOMES.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="block text-sm font-medium">Ghi chú *</span>
            <textarea
              className="w-full rounded-lg border-2 border-slate-400 bg-white px-3 py-2 text-sm dark:border-slate-500 dark:bg-slate-900"
              rows={3}
              maxLength={1000}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
          <p className="text-xs text-slate-500">Kết quả được thêm vào lịch sử đơn và không sửa được. "Không liên lạc được" thì có thể ghi thêm lần gọi sau.</p>
        </div>
      </Modal>
    </div>
  );
}
