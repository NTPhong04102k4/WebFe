import { useEffect, useState } from "react";
import {
  Calculator,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Eye,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { Modal, notify } from "@ntphong04102k4/core-sdk";
import {
  useFinancePayrolls,
  useFinancePayrollMutations,
} from "@soldcars/shared/query/finance/useFinanceQueries";
import type { PayrollViewModel } from "@soldcars/shared/services/api/functions/hr/hr.types";
import { monthRangeLocal, toLocalDateString } from "@soldcars/shared/common/utils/localDate";
import { payrollStatusLabel } from "./financeHelpers";
import { PayrollFormModal } from "./PayrollFormModal";

const fmt = (v: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(v);

const STATUS_COLORS: Record<string, string> = {
  Draft: "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300",
  Approved: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  Paid: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
};

const PAGE_SIZE = 10;

type Props = {
  totalExpense: number;
  fromDate?: string;
  toDate?: string;
};

function monthToRange(month: string) {
  const [y, m] = month.split("-").map(Number);
  return monthRangeLocal(new Date(y, m - 1, 1));
}

type ConfirmAction =
  | { type: "recalculate"; month: string }
  | { type: "markPaid"; payroll: PayrollViewModel }
  | { type: "delete"; payroll: PayrollViewModel };

export function PayrollTable({ totalExpense, fromDate: fromProp, toDate: toProp }: Props) {
  const [month, setMonth] = useState(() => toLocalDateString(new Date()).slice(0, 7));
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<ConfirmAction | null>(null);

  useEffect(() => {
    if (fromProp) {
      setMonth(fromProp.slice(0, 7));
      setPage(1);
    }
  }, [fromProp]);

  const controlled = !!fromProp;
  const { from: derivedFrom, to: derivedTo } = monthToRange(month);
  const queryFromDate = fromProp ?? derivedFrom;
  const queryToDate = toProp ?? derivedTo;

  const { data, isLoading } = useFinancePayrolls({
    page,
    pageSize: PAGE_SIZE,
    fromDate: queryFromDate,
    toDate: queryToDate,
  });
  const { markPaid, deletePayroll, recalculatePayroll } = useFinancePayrollMutations();

  const handleRecalculate = () => setConfirmAction({ type: "recalculate", month });

  const payrolls = data?.data ?? [];
  const total = data?.totalCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const handleMarkPaid = (payroll: PayrollViewModel) =>
    setConfirmAction({ type: "markPaid", payroll });

  const handleDelete = (payroll: PayrollViewModel) =>
    setConfirmAction({ type: "delete", payroll });

  const isConfirmPending =
    recalculatePayroll.isPending || markPaid.isPending || deletePayroll.isPending;

  const executeConfirm = () => {
    if (!confirmAction) return;
    if (confirmAction.type === "recalculate") {
      const [y, m] = confirmAction.month.split("-").map(Number);
      recalculatePayroll.mutate(
        { year: y, month: m },
        {
          onSuccess: (res) => {
            const d = (res as { data?: { updated?: number } })?.data;
            notify.success(`Đã tính lương cho ${d?.updated ?? 0} kỹ thuật viên`);
            setConfirmAction(null);
          },
        }
      );
      return;
    }
    if (confirmAction.type === "markPaid") {
      markPaid.mutate(
        {
          id: confirmAction.payroll.payrollID,
          body: { paymentStatus: "Paid", paidDate: toLocalDateString(new Date()) },
        },
        {
          onSuccess: () => {
            notify.success("Đã đánh dấu đã trả lương");
            setConfirmAction(null);
          },
        }
      );
      return;
    }
    deletePayroll.mutate(confirmAction.payroll.payrollID, {
      onSuccess: () => {
        notify.success("Đã xoá phiếu lương");
        setConfirmAction(null);
      },
    });
  };

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 p-4 dark:border-slate-700">
        <div>
          <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">Quản lý lương</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">Tổng chi tháng: <span className="font-medium text-red-500 dark:text-red-200">{fmt(totalExpense)}</span></p>
        </div>
        <div className="flex items-center gap-2">
          {controlled ? (
            <span className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
              {queryFromDate} → {queryToDate}
            </span>
          ) : (
            <input
              type="month"
              value={month}
              onChange={(e) => { setMonth(e.target.value); setPage(1); }}
              className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
            />
          )}
          <button
            onClick={handleRecalculate}
            disabled={recalculatePayroll.isPending}
            title="Tính lại lương từ dữ liệu WorkOrder thực tế trong tháng"
            className="flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-sm font-medium text-emerald-700 hover:bg-emerald-100 disabled:opacity-50 dark:border-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400"
          >
            <Calculator className="h-4 w-4" />
            {recalculatePayroll.isPending ? "Đang tính..." : "Tính lương tự động"}
          </button>
          <button
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Tạo phiếu
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-200 dark:border-slate-700">
            <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
              <th className="px-4 py-3">Nhân viên</th>
              <th className="px-4 py-3">Kỳ lương</th>
              <th className="px-4 py-3 text-right">Lương CB</th>
              <th className="px-4 py-3 text-right">Thưởng</th>
              <th className="px-4 py-3 text-right">Khấu trừ</th>
              <th className="px-4 py-3 text-right">Thực nhận</th>
              <th className="px-4 py-3">Trạng thái</th>
              <th className="px-4 py-3">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {isLoading && (
              <tr><td colSpan={8} className="py-12 text-center text-slate-400">Đang tải...</td></tr>
            )}
            {!isLoading && payrolls.length === 0 && (
              <tr><td colSpan={8} className="py-12 text-center text-slate-400">Không có phiếu lương nào.</td></tr>
            )}
            {payrolls.map((p) => (
              <tr key={p.payrollID} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                <td className="px-4 py-3 font-medium text-slate-700 dark:text-slate-200">{p.staffFullName ?? `Staff #${p.staffID}`}</td>
                <td className="px-4 py-3 text-slate-500 dark:text-slate-400">{p.payPeriod}</td>
                <td className="px-4 py-3 text-right text-slate-600 dark:text-slate-300">{fmt(p.baseSalary)}</td>
                <td className="px-4 py-3 text-right text-emerald-600 dark:text-emerald-300">{fmt(p.bonusAmount)}</td>
                <td className="px-4 py-3 text-right text-red-500 dark:text-red-200">{fmt(p.deductionAmount + p.taxAmount)}</td>
                <td className="px-4 py-3 text-right font-bold text-slate-800 dark:text-slate-100">{fmt(p.netSalary)}</td>
                <td className="px-4 py-3">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_COLORS[p.paymentStatus] ?? STATUS_COLORS.Draft}`}>
                    {payrollStatusLabel(p.paymentStatus)}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex gap-1.5">
                    {p.paymentStatus === "Draft" && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleMarkPaid(p)}
                          className="inline-flex items-center gap-1 rounded border border-blue-400 px-2 py-1 text-xs font-medium text-blue-600 transition-colors hover:bg-blue-50 dark:border-blue-400/60 dark:text-blue-300 dark:hover:bg-blue-900/50"
                          title="Đánh dấu đã trả"
                        >
                          <CheckSquare className="h-3.5 w-3.5" />
                          <span>Đã trả</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          className="inline-flex items-center gap-1 rounded border border-red-300 px-2 py-1 text-xs font-medium text-red-500 transition-colors hover:bg-red-50 dark:border-red-400/60 dark:text-red-200 dark:hover:bg-red-900/60"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Xoá</span>
                        </button>
                      </>
                    )}
                    {p.paymentStatus === "Approved" && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleMarkPaid(p)}
                          className="inline-flex items-center gap-1 rounded border border-emerald-400 px-2 py-1 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-50 dark:border-emerald-500/60 dark:text-emerald-300 dark:hover:bg-emerald-900/40"
                        >
                          <CheckSquare className="h-3.5 w-3.5" />
                          <span>Đã trả</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(p)}
                          className="inline-flex items-center gap-1 rounded border border-red-300 px-2 py-1 text-xs font-medium text-red-500 transition-colors hover:bg-red-50 dark:border-red-400/60 dark:text-red-200 dark:hover:bg-red-900/60"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Xoá</span>
                        </button>
                      </>
                    )}
                    {p.paymentStatus === "Paid" && (
                      <span className="flex items-center gap-1 text-xs text-slate-400">
                        <Eye className="h-3.5 w-3.5" />
                        {p.paidDate ? new Date(p.paidDate).toLocaleDateString("vi-VN") : "Xem"}
                      </span>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-slate-200 p-4 text-sm dark:border-slate-700">
          <span className="text-slate-500 dark:text-slate-400">Tổng {total} · Trang {page}/{totalPages}</span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Trước</span>
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span>Sau</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <PayrollFormModal open={modalOpen} onClose={() => setModalOpen(false)} />

      <Modal
        open={Boolean(confirmAction)}
        onClose={() => !isConfirmPending && setConfirmAction(null)}
        title={
          confirmAction?.type === "recalculate"
            ? "Tính lại lương tự động"
            : confirmAction?.type === "markPaid"
              ? "Xác nhận đã trả lương"
              : "Xác nhận xoá phiếu lương"
        }
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={isConfirmPending}
              onClick={() => setConfirmAction(null)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
              <span>Huỷ</span>
            </button>
            <button
              type="button"
              disabled={isConfirmPending}
              onClick={executeConfirm}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-medium text-white disabled:opacity-50 ${
                confirmAction?.type === "delete"
                  ? "bg-red-500 hover:bg-red-600 dark:hover:bg-red-400"
                  : confirmAction?.type === "markPaid"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {confirmAction?.type === "delete" ? (
                <Trash2 className="h-4 w-4" />
              ) : confirmAction?.type === "markPaid" ? (
                <CheckSquare className="h-4 w-4" />
              ) : (
                <Calculator className="h-4 w-4" />
              )}
              <span>
                {isConfirmPending
                  ? "Đang xử lý..."
                  : confirmAction?.type === "delete"
                    ? "Xoá phiếu"
                    : confirmAction?.type === "markPaid"
                      ? "Xác nhận đã trả"
                      : "Tính lại"}
              </span>
            </button>
          </div>
        }
      >
        {confirmAction?.type === "recalculate" && (
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Tính lại lương từ phiếu công việc cho tháng{" "}
            <strong className="text-slate-900 dark:text-slate-100">
              {confirmAction.month}
            </strong>
            ? Hệ thống sẽ cập nhật giờ làm, số công việc hoàn thành và hoa hồng từ dữ liệu thực tế.
          </p>
        )}
        {confirmAction?.type === "markPaid" && (
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Đánh dấu đã trả lương kỳ{" "}
            <strong className="text-slate-900 dark:text-slate-100">
              {confirmAction.payroll.payPeriod}
            </strong>{" "}
            cho{" "}
            <strong className="text-slate-900 dark:text-slate-100">
              {confirmAction.payroll.staffFullName ?? `Nhân viên #${confirmAction.payroll.staffID}`}
            </strong>
            ?
          </p>
        )}
        {confirmAction?.type === "delete" && (
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Bạn có chắc muốn xoá phiếu lương của{" "}
            <strong className="text-slate-900 dark:text-slate-100">
              {confirmAction.payroll.staffFullName ?? `Nhân viên #${confirmAction.payroll.staffID}`}
            </strong>{" "}
            không?
          </p>
        )}
      </Modal>
    </div>
  );
}
