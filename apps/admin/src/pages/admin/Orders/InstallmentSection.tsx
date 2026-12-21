import { useEffect, useState } from "react";
import { Banknote, CreditCard, X } from "lucide-react";
import { Input, Loading, Modal, notify } from "@ntphong04102k4/core-sdk";
import { useInstallmentSchedule, usePayInstallment } from "@soldcars/shared/query/order/useOrderQueries";
import { useAuthStore } from "@soldcars/shared/stores/authStore";

const fmt = (v: number) => new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(v);
const fmtDate = (v?: string | null) => (v ? new Date(v).toLocaleDateString("vi-VN") : "—");

const PERIOD_STATUS: Record<string, { label: string; cls: string }> = {
  Paid: { label: "Đã trả", cls: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300" },
  Partial: { label: "Trả một phần", cls: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300" },
  Overdue: { label: "Quá hạn", cls: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300" },
  Pending: { label: "Chưa tới hạn", cls: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300" },
};

type Props = { orderNumber: string; monthlyPayment?: number | null; installmentMonths?: number | null; downPayment?: number | null };

export function InstallmentSection({ orderNumber, monthlyPayment, installmentMonths, downPayment }: Props) {
  // Lịch chỉ có sau khi khách trả đủ khoản trả trước; trước đó backend trả ScheduleNotGenerated.
  const { data, isLoading, isError } = useInstallmentSchedule(orderNumber);
  const canCollect = useAuthStore((s) => s.isStaff());
  const [payOpen, setPayOpen] = useState(false);

  return (
    <section>
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Trả góp</h3>
      <div className="space-y-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm dark:border-blue-700 dark:bg-blue-900/20">
        <div className="flex items-center gap-2 font-medium text-blue-700 dark:text-blue-300">
          <CreditCard className="h-4 w-4" aria-hidden />
          <span>{installmentMonths ?? data?.installmentMonths ?? "—"} tháng</span>
          {monthlyPayment != null && <span className="ml-auto">{fmt(monthlyPayment)}/tháng</span>}
        </div>
        {downPayment != null && (
          <div className="flex justify-between text-slate-600 dark:text-slate-400">
            <span>Trả trước</span>
            <span className="font-medium">{fmt(downPayment)}</span>
          </div>
        )}

        {isLoading && (
          <div className="flex justify-center py-3">
            <Loading />
          </div>
        )}
        {!isLoading && (isError || !data) && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Lịch trả góp được tạo sau khi khách thanh toán đủ khoản trả trước.
          </p>
        )}
        {data && (
          <>
            <div className="grid grid-cols-3 gap-2 border-t border-blue-200 pt-2 text-xs dark:border-blue-700">
              <div>
                <p className="text-slate-500 dark:text-slate-400">Đã trả</p>
                <p className="font-semibold text-slate-800 dark:text-slate-100">{fmt(data.totalPaid)}</p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">Còn lại</p>
                <p className="font-semibold text-red-600 dark:text-red-300">{fmt(data.remaining)}</p>
              </div>
              <div>
                <p className="text-slate-500 dark:text-slate-400">Kỳ đã trả</p>
                <p className="font-semibold text-slate-800 dark:text-slate-100">
                  {data.periodsPaid}/{data.periodsTotal}
                </p>
              </div>
            </div>
            <div className="max-h-56 overflow-y-auto rounded border border-blue-100 bg-white dark:border-blue-800 dark:bg-slate-900">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-slate-50 text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                  <tr>
                    <th className="px-2 py-1 text-left">Kỳ</th>
                    <th className="px-2 py-1 text-left">Hạn</th>
                    <th className="px-2 py-1 text-right">Phải trả</th>
                    <th className="px-2 py-1 text-right">Đã trả</th>
                    <th className="px-2 py-1 text-left">Trạng thái</th>
                  </tr>
                </thead>
                <tbody>
                  {data.periods.map((p) => {
                    const st = PERIOD_STATUS[p.status] ?? { label: p.status, cls: PERIOD_STATUS.Pending.cls };
                    return (
                      <tr key={p.periodNumber} className="border-t border-slate-100 dark:border-slate-800">
                        <td className="px-2 py-1">{p.periodNumber}</td>
                        <td className="px-2 py-1">{fmtDate(p.dueDate)}</td>
                        <td className="px-2 py-1 text-right">{fmt(p.totalAmount)}</td>
                        <td className="px-2 py-1 text-right">{fmt(p.paidAmount)}</td>
                        <td className="px-2 py-1">
                          <span className={`rounded-full px-1.5 py-0.5 ${st.cls}`}>{st.label}</span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {canCollect && !data.isCompleted && data.remaining > 0 && (
              <button
                type="button"
                onClick={() => setPayOpen(true)}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-green-300 px-3 py-2 text-sm font-medium text-green-700 hover:bg-green-50 dark:border-green-700 dark:text-green-300 dark:hover:bg-green-900/30"
              >
                <Banknote className="h-4 w-4" /> Thu tiền kỳ trả góp
              </button>
            )}
          </>
        )}
      </div>

      <PayInstallmentModal
        open={payOpen}
        orderNumber={orderNumber}
        suggestedAmount={monthlyPayment ?? data?.monthlyPayment ?? 0}
        onClose={() => setPayOpen(false)}
      />
    </section>
  );
}

function PayInstallmentModal({
  open,
  orderNumber,
  suggestedAmount,
  onClose,
}: {
  open: boolean;
  orderNumber: string;
  suggestedAmount: number;
  onClose: () => void;
}) {
  const [amount, setAmount] = useState("");
  const [receiptNumber, setReceiptNumber] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const pay = usePayInstallment(orderNumber);

  useEffect(() => {
    if (!open) return;
    setAmount(suggestedAmount > 0 ? String(Math.round(suggestedAmount)) : "");
    setReceiptNumber("");
    setSubmitted(false);
  }, [open, suggestedAmount]);

  const parsed = Number(amount.replace(/\D/g, ""));
  const amountError = submitted && (!parsed || parsed <= 0) ? "Vui lòng nhập số tiền hợp lệ" : undefined;

  const submit = () => {
    setSubmitted(true);
    if (!parsed || parsed <= 0) return;
    pay.mutate(
      { amount: parsed, receiptNumber: receiptNumber.trim() || undefined },
      {
        onSuccess: (res) => {
          if (res && res.success === false) return;
          notify.success("Đã ghi nhận tiền kỳ trả góp");
          onClose();
        },
      }
    );
  };

  return (
    <Modal
      open={open}
      title="Thu tiền kỳ trả góp"
      onClose={onClose}
      size="sm"
      footer={
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={pay.isPending}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" /> Huỷ
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={pay.isPending}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
          >
            <Banknote className="h-4 w-4" /> {pay.isPending ? "Đang ghi..." : "Xác nhận thu"}
          </button>
        </div>
      }
    >
      <div className="space-y-3">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Số tiền được phân bổ vào các kỳ còn nợ theo thứ tự, kỳ sớm nhất trước.
        </p>
        <Input
          label="Số tiền (VNĐ)"
          inputMode="numeric"
          value={amount}
          onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
          error={amountError}
        />
        <Input
          label="Số phiếu thu (tuỳ chọn)"
          value={receiptNumber}
          onChange={(e) => setReceiptNumber(e.target.value)}
        />
      </div>
    </Modal>
  );
}
