import { useState } from "react";
import { notify } from "@ntphong04102k4/core-sdk";
import { FileText, Undo2 } from "lucide-react";
import { orderApi } from "@soldcars/shared/services/api/functions/orders/order.api";
import type { OrderViewModel, RefundReasonCode, RefundRequest } from "@soldcars/shared/services/api/functions/orders/order.api";
import { useRefundMutations, useRefundRequests } from "@soldcars/shared/query/order/useOrderQueries";
import { useAuthStore } from "@soldcars/shared/stores/authStore";

const fmt = (v: number) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(v);
const fmtDate = (v?: string | null) => (v ? new Date(v).toLocaleDateString("vi-VN") : "—");

/** Chính sách H1–H6 (SRS §2.4.6 C). H4/H5 là mất cọc nên không có trong danh sách tạo yêu cầu. */
const REASONS: { code: RefundReasonCode; label: string }[] = [
  { code: "H1", label: "H1 — Lỗi đại lý (hoàn 100% + bồi thường bằng tiền cọc)" },
  { code: "H2", label: "H2 — Lý do chính đáng có giấy tờ (hoàn 100%)" },
  { code: "H3", label: "H3 — Đổi ý trong 48 giờ sau khi cọc (hoàn 100%)" },
  { code: "H6", label: "H6 — Chuyển trùng / dư (hoàn phần dư)" },
];

const STATUS: Record<string, { label: string; cls: string }> = {
  Pending: { label: "Chờ duyệt", cls: "bg-amber-100 text-amber-800" },
  Approved: { label: "Đã duyệt — chờ chuyển tiền", cls: "bg-blue-100 text-blue-700" },
  Rejected: { label: "Đã từ chối", cls: "bg-slate-100 text-slate-600" },
  Paid: { label: "Đã chuyển tiền", cls: "bg-green-100 text-green-700" },
};

const NEEDS_DETAIL: RefundReasonCode[] = ["H1", "H2", "H6"];

/**
 * Hoàn cọc trên một đơn (QĐ-38, QĐ-41…QĐ-44): Kế toán tạo → SalesManager duyệt (khác người tạo) →
 * Kế toán xác nhận đã chuyển. Backend kiểm lại vai trò, chi nhánh và quy tắc; màn hình chỉ ẩn nút không dùng được.
 */
export function RefundSection({ order }: { order: OrderViewModel }) {
  const role = useAuthStore((s) => s.user?.role);
  const isAccountant = role === "Accountant";
  const isManager = role === "SalesManager";
  const { data, isLoading } = useRefundRequests({ orderNumber: order.orderNumber, page: 1, pageSize: 20 }, isAccountant || isManager);
  const m = useRefundMutations();

  const [reason, setReason] = useState<RefundReasonCode>("H2");
  const [amount, setAmount] = useState("");
  const [detail, setDetail] = useState("");
  // R-13: chứng từ tải lên hệ thống, lưu riêng tư; chỉ gửi tham chiếu khi tạo yêu cầu
  const [evidenceFile, setEvidenceFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  if (!isAccountant && !isManager) return null;
  const rows = data?.data ?? [];
  const hasPending = rows.some((r) => r.status === "Pending");
  const hasMoney = order.paymentStatus === "PartialPaid" || order.paymentStatus === "Paid" || rows.length > 0;

  const create = async () => {
    if (NEEDS_DETAIL.includes(reason) && !detail.trim()) {
      notify.error("H1, H2, H6 cần mô tả lý do và chứng từ.");
      return;
    }
    let evidencePath: string | undefined;
    if (evidenceFile) {
      setUploading(true);
      try {
        evidencePath = await orderApi.uploadRefundEvidence(evidenceFile);
      } catch {
        setUploading(false);
        return; // interceptor đã hiện lỗi (ví dụ tệp không phải PDF/ảnh thật)
      }
      setUploading(false);
    }
    m.create.mutate(
      { orderNumber: order.orderNumber, body: { reasonCode: reason, amount: reason === "H6" ? Number(amount) : undefined, reasonDetail: detail.trim() || undefined, evidencePath } },
      { onSuccess: () => { notify.success("Đã tạo yêu cầu hoàn cọc, chờ quản lý duyệt"); setDetail(""); setAmount(""); setEvidenceFile(null); } }
    );
  };

  const viewEvidence = async (r: RefundRequest) => {
    try {
      const url = await orderApi.refundEvidenceUrl(r.refundRequestID);
      window.open(url, "_blank", "noopener,noreferrer");
    } catch {
      // interceptor đã hiện lỗi
    }
  };

  const decide = (r: RefundRequest, approve: boolean) => {
    const note = approve ? undefined : window.prompt("Lý do từ chối yêu cầu hoàn:")?.trim();
    if (!approve && !note) return;
    m.decide.mutate({ id: r.refundRequestID, approve, note }, {
      onSuccess: () => notify.success(approve ? "Đã duyệt hoàn cọc" : "Đã từ chối yêu cầu hoàn"),
    });
  };

  const paid = (r: RefundRequest) => {
    const ref = window.prompt("Mã giao dịch chuyển tiền hoàn cho khách:")?.trim();
    if (!ref) return;
    m.paid.mutate({ id: r.refundRequestID, paidReference: ref }, { onSuccess: () => notify.success("Đã xác nhận chuyển tiền hoàn") });
  };

  return (
    <section>
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Hoàn cọc</h3>
      <div className="space-y-3 rounded-lg border border-slate-200 p-3 text-sm dark:border-slate-700">
        {isLoading ? (
          <p className="text-slate-500">Đang tải...</p>
        ) : rows.length === 0 ? (
          <p className="text-slate-500">Chưa có yêu cầu hoàn cọc.</p>
        ) : (
          <ul className="space-y-2">
            {rows.map((r) => (
              <li key={r.refundRequestID} className="space-y-1 rounded-md bg-slate-50 p-2 dark:bg-slate-800/50">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium">#{r.refundRequestID} · {r.reasonCode} · {fmt(r.refundAmount)}</span>
                  <span className={`rounded px-2 py-0.5 text-xs ${STATUS[r.status]?.cls ?? ""}`}>{STATUS[r.status]?.label ?? r.status}</span>
                </div>
                {r.compensationAmount > 0 && <p className="text-xs text-slate-600">Bồi thường thêm: {fmt(r.compensationAmount)}</p>}
                {r.reasonDetail && <p className="text-xs text-slate-600">{r.reasonDetail}</p>}
                {r.payoutDueBy && r.status === "Approved" && <p className="text-xs text-amber-700">Hạn chuyển tiền: {fmtDate(r.payoutDueBy)}</p>}
                {r.paidReference && <p className="text-xs text-green-700">Mã giao dịch: {r.paidReference} ({fmtDate(r.paidAt)})</p>}
                {r.decisionNote && <p className="text-xs text-slate-500">Ghi chú duyệt: {r.decisionNote}</p>}
                <div className="flex gap-2">
                  {r.hasEvidence && (
                    <button type="button" onClick={() => viewEvidence(r)}
                      className="inline-flex items-center gap-1 rounded border border-slate-300 px-2.5 py-1 text-xs">
                      <FileText className="h-3.5 w-3.5" aria-hidden />Xem chứng từ
                    </button>
                  )}
                  {isManager && r.status === "Pending" && (
                    <>
                      <button type="button" disabled={m.decide.isPending} onClick={() => decide(r, true)}
                        className="rounded bg-blue-700 px-2.5 py-1 text-xs font-medium text-white disabled:opacity-50">Duyệt hoàn</button>
                      <button type="button" disabled={m.decide.isPending} onClick={() => decide(r, false)}
                        className="rounded border border-slate-300 px-2.5 py-1 text-xs disabled:opacity-50">Từ chối</button>
                    </>
                  )}
                  {isAccountant && r.status === "Approved" && (
                    <button type="button" disabled={m.paid.isPending} onClick={() => paid(r)}
                      className="rounded bg-green-700 px-2.5 py-1 text-xs font-medium text-white disabled:opacity-50">Xác nhận đã chuyển</button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}

        {isAccountant && hasMoney && !hasPending && (
          <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-700">
            <p className="inline-flex items-center gap-1.5 font-medium"><Undo2 className="h-4 w-4" aria-hidden />Tạo yêu cầu hoàn</p>
            <select value={reason} onChange={(e) => setReason(e.target.value as RefundReasonCode)}
              className="w-full rounded border border-slate-300 bg-white px-2 py-1.5 dark:bg-slate-900">
              {REASONS.map((x) => <option key={x.code} value={x.code}>{x.label}</option>)}
            </select>
            {reason === "H6" && (
              <input type="number" min={1} value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="Số tiền khách chuyển dư (VND)"
                className="w-full rounded border border-slate-300 px-2 py-1.5 dark:bg-slate-900" />
            )}
            <textarea value={detail} onChange={(e) => setDetail(e.target.value)} rows={2} maxLength={1000}
              placeholder={NEEDS_DETAIL.includes(reason) ? "Mô tả lý do và chứng từ (bắt buộc)" : "Ghi chú (tuỳ chọn)"}
              className="w-full rounded border border-slate-300 px-2 py-1.5 dark:bg-slate-900" />
            <label className="block text-xs text-slate-600">
              Chứng từ (PDF hoặc ảnh, tối đa 20 MB; lưu riêng tư, chỉ kế toán và quản lý xem được)
              <input type="file" accept="application/pdf,image/*" className="mt-1 block w-full text-xs"
                onChange={(e) => setEvidenceFile(e.target.files?.[0] ?? null)} />
            </label>
            <button type="button" disabled={uploading || m.create.isPending || (reason === "H6" && !(Number(amount) > 0))} onClick={create}
              className="rounded bg-slate-900 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50 dark:bg-slate-100 dark:text-slate-900">
              {uploading ? "Đang tải chứng từ..." : m.create.isPending ? "Đang gửi..." : "Gửi yêu cầu hoàn"}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
