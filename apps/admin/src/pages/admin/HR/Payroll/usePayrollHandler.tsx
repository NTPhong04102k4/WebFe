import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { CheckCircle2 } from "lucide-react";
import { notify } from "@ntphong04102k4/core-sdk";
import { usePayrolls, usePayrollMutations } from "@soldcars/shared/query/hr/useHrQueries";
import type { PayrollRequest, PayrollViewModel } from "@soldcars/shared/services/api/functions/hr/hr.types";
import { formatCurrency } from "@soldcars/shared/common/utils/formatCurrency";
import { toLocalDateString } from "@soldcars/shared/common/utils/localDate";
import { validatePayrollForm, type PayrollFormField } from "@/common/validation/adminForms";

const PAYROLL_STATUS_LABEL: Record<string, string> = {
  Draft: "Nháp",
  Pending: "Chờ thanh toán",
  Approved: "Đã duyệt",
  Paid: "Đã thanh toán",
};

export function createEmptyPayrollForm(now: Date = new Date()): PayrollRequest {
  return {
    staffID: 0,
    payPeriod: `${toLocalDateString(now).slice(0, 7)}-01`,
    baseSalary: 0,
    workingHours: 0,
    overtimeHours: 0,
    jobsCompleted: 0,
    commissionAmount: 0,
    bonusAmount: 0,
    deductionAmount: 0,
    taxAmount: 0,
    notes: "",
  };
}

export const emptyForm: PayrollRequest = createEmptyPayrollForm();

export function usePayrollHandler() {
  const [page, setPage] = useState(1);
  const [staffId, setStaffId] = useState("");
  const [period, setPeriod] = useState("");
  const [open, setOpen] = useState(false);
  const [payOpen, setPayOpen] = useState<PayrollViewModel | null>(null);
  const [form, setForm] = useState<PayrollRequest>(() => createEmptyPayrollForm());
  const [formErrors, setFormErrors] = useState<Partial<Record<PayrollFormField, string>>>({});

  const { data, isLoading, error } = usePayrolls({
    page,
    pageSize: 20,
    staffId: staffId ? Number(staffId) : undefined,
    period: period ? `${period}-01` : undefined,
  });
  const { createPayroll, markPayrollPaid } = usePayrollMutations();
  const payrolls = data?.data ?? [];

  const clearFieldError = (field: PayrollFormField) => {
    setFormErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const openCreate = () => {
    setForm(createEmptyPayrollForm());
    setFormErrors({});
    setOpen(true);
  };

  const save = async () => {
    const errors = validatePayrollForm({
      staffID: form.staffID,
      payPeriod: form.payPeriod,
      baseSalary: form.baseSalary,
      workingHours: form.workingHours,
      overtimeHours: form.overtimeHours,
    });
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});
    try {
      const payload = { ...form, payPeriod: new Date(form.payPeriod).toISOString() };
      await createPayroll.mutateAsync(payload);
      notify.success("Tạo bảng lương thành công");
      setOpen(false);
    } catch {
      // interceptor đã hiện toast lỗi
    }
  };

  const markPaid = async () => {
    if (!payOpen) return;
    try {
      await markPayrollPaid.mutateAsync({
        id: payOpen.payrollID,
        body: { paymentStatus: "Paid", paidDate: new Date().toISOString() },
      });
      notify.success("Đã đánh dấu đã thanh toán");
      setPayOpen(null);
    } catch {
      // interceptor đã hiện toast lỗi
    }
  };

  const columns = useMemo<ColumnDef<PayrollViewModel>[]>(
    () => [
      {
        accessorKey: "staffFullName",
        header: "Nhân sự",
        cell: ({ row }) => row.original.staffFullName || `Nhân sự #${row.original.staffID}`,
      },
      {
        accessorKey: "payPeriod",
        header: "Kỳ lương",
        cell: ({ getValue }) => String(getValue()).slice(0, 7),
      },
      {
        accessorKey: "baseSalary",
        header: "Lương cơ bản",
        cell: ({ getValue }) => formatCurrency(Number(getValue() || 0)),
      },
      {
        id: "commission",
        header: "Hoa hồng (theo việc)",
        cell: ({ row }) => (
          <div className="text-right">
            <div>{formatCurrency(Number(row.original.commissionAmount || 0))}</div>
            <div className="text-xs text-slate-500 dark:text-slate-400">{row.original.jobsCompleted || 0} việc</div>
          </div>
        ),
      },
      {
        accessorKey: "grossSalary",
        header: "Lương gộp",
        cell: ({ getValue }) => formatCurrency(Number(getValue() || 0)),
      },
      {
        accessorKey: "netSalary",
        header: "Thực lĩnh",
        cell: ({ getValue }) => formatCurrency(Number(getValue() || 0)),
      },
      {
        accessorKey: "paymentStatus",
        header: "Trạng thái",
        cell: ({ getValue }) => {
          const st = String(getValue() || "");
          return PAYROLL_STATUS_LABEL[st] ?? st;
        },
      },
      {
        id: "actions",
        header: "Hành động",
        enableSorting: false,
        cell: ({ row }) => {
          const isPaid = row.original.paymentStatus === "Paid";
          return (
            <div className="flex justify-end gap-2">
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 px-3 py-1.5 text-sm text-emerald-700 hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-emerald-500/60 dark:text-emerald-300 dark:hover:bg-emerald-900/40"
                onClick={() => setPayOpen(row.original)}
                disabled={isPaid}
              >
                <CheckCircle2 className="h-4 w-4" />
                {isPaid ? "Đã thanh toán" : "Thanh toán"}
              </button>
            </div>
          );
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  return {
    page, setPage,
    staffId, setStaffId,
    period, setPeriod,
    open, setOpen,
    payOpen, setPayOpen,
    form, setForm,
    formErrors,
    clearFieldError,
    data, isLoading, error,
    payrolls,
    columns,
    openCreate,
    save,
    markPaid,
    isSaving: createPayroll.isPending,
    isMarkingPaid: markPayrollPaid.isPending,
  };
}
