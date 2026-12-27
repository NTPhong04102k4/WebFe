"use client";

import { useState } from "react";
import { FileText } from "lucide-react";
import { useAcceptDepositTerms, useDepositTerms } from "@soldcars/shared/query/order/useOrderQueries";
import { toFriendlyErrorMessage } from "@/lib/errorMessage";

/**
 * QĐ-44: khách đọc và đồng ý điều khoản đặt cọc/hoàn cọc NGAY TRƯỚC khi nhận mã QR cọc.
 * Backend lưu phiên bản + thời điểm đồng ý; chưa đồng ý thì payment-info trả DepositTermsRequired.
 */
export function DepositTermsPanel({ orderNumber }: { orderNumber: string }) {
  const terms = useDepositTerms();
  const accept = useAcceptDepositTerms(orderNumber);
  const [agreed, setAgreed] = useState(false);

  if (terms.isLoading) return <p className="text-sm text-slate-600">Đang tải điều khoản đặt cọc...</p>;
  if (terms.error || !terms.data)
    return (
      <p className="text-sm text-red-700">
        {toFriendlyErrorMessage(terms.error, "Không tải được điều khoản đặt cọc. Vui lòng thử lại.")}
      </p>
    );

  return (
    <div className="space-y-3">
      <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-800">
        <FileText className="h-4 w-4 shrink-0 text-blue-700" />
        <span>Điều khoản đặt cọc (phiên bản {terms.data.version})</span>
      </p>
      <div className="max-h-56 overflow-y-auto whitespace-pre-line rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
        {terms.data.content}
      </div>
      <label className="flex items-start gap-2 text-sm text-slate-700">
        <input
          type="checkbox"
          className="mt-0.5 h-4 w-4"
          checked={agreed}
          onChange={(e) => setAgreed(e.target.checked)}
        />
        <span>Tôi đã đọc và đồng ý điều khoản đặt cọc, hoàn cọc ở trên.</span>
      </label>
      {accept.error && (
        <p className="text-sm text-red-700">{toFriendlyErrorMessage(accept.error, "Không ghi nhận được, vui lòng thử lại.")}</p>
      )}
      <button
        type="button"
        disabled={!agreed || accept.isPending}
        onClick={() => accept.mutate(terms.data!.version)}
        className="w-full rounded-lg bg-blue-700 px-3 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
      >
        {accept.isPending ? "Đang ghi nhận..." : "Đồng ý và nhận mã chuyển khoản cọc"}
      </button>
    </div>
  );
}
