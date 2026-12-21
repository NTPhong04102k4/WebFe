import { useEffect, useState } from "react";
import { Plus, X } from "lucide-react";
import { Modal, notify } from "@ntphong04102k4/core-sdk";
import { useFinancePayrollMutations } from "@soldcars/shared/query/finance/useFinanceQueries";
import { useStaffList } from "@soldcars/shared/query/staff/useStaffQueries";
import type { PayrollRequest } from "@soldcars/shared/services/api/functions/hr/hr.types";
import { toLocalDateString } from "@soldcars/shared/common/utils/localDate";

export type FinancePayrollFormField =
  | "staffID"
  | "payPeriod"
  | "baseSalary"
  | "workingHours"
  | "overtimeHours"
  | "jobsCompleted"
  | "commissionAmount"
  | "bonusAmount"
  | "deductionAmount"
  | "taxAmount";

export function validateFinancePayrollForm(
  form: PayrollRequest
): Partial<Record<FinancePayrollFormField, string>> {
  const errors: Partial<Record<FinancePayrollFormField, string>> = {};
  if (!Number.isInteger(form.staffID) || form.staffID <= 0) {
    errors.staffID = "Vui lòng chọn nhân viên.";
  }
  if (!/^\d{4}-\d{2}$/.test(form.payPeriod.trim())) {
    errors.payPeriod = "Kỳ lương không hợp lệ (YYYY-MM).";
  }
  if (!Number.isFinite(form.baseSalary) || form.baseSalary < 0) {
    errors.baseSalary = "Lương cơ bản không được âm.";
  }
  if (!Number.isFinite(form.workingHours) || form.workingHours < 0) {
    errors.workingHours = "Giờ làm việc không được âm.";
  }
  if (!Number.isFinite(form.overtimeHours) || form.overtimeHours < 0) {
    errors.overtimeHours = "Giờ tăng ca không được âm.";
  }
  if (!Number.isFinite(form.jobsCompleted) || form.jobsCompleted < 0) {
    errors.jobsCompleted = "Số công việc hoàn thành không được âm.";
  }
  if (!Number.isFinite(form.commissionAmount) || form.commissionAmount < 0) {
    errors.commissionAmount = "Hoa hồng không được âm.";
  }
  if (!Number.isFinite(form.bonusAmount) || form.bonusAmount < 0) {
    errors.bonusAmount = "Thưởng không được âm.";
  }
  if (!Number.isFinite(form.deductionAmount) || form.deductionAmount < 0) {
    errors.deductionAmount = "Khấu trừ không được âm.";
  }
  if (!Number.isFinite(form.taxAmount) || form.taxAmount < 0) {
    errors.taxAmount = "Thuế không được âm.";
  }
  return errors;
}

type Props = {
  open: boolean;
  onClose: () => void;
};

const emptyForm = (): PayrollRequest => ({
  staffID: 0,
  payPeriod: toLocalDateString(new Date()).slice(0, 7),
  baseSalary: 0,
  workingHours: 160,
  overtimeHours: 0,
  jobsCompleted: 0,
  commissionAmount: 0,
  bonusAmount: 0,
  deductionAmount: 0,
  taxAmount: 0,
  notes: "",
});

const fmt = (v: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(v);

export function PayrollFormModal({ open, onClose }: Props) {
  const [form, setForm] = useState<PayrollRequest>(emptyForm());
  const [errors, setErrors] = useState<Partial<Record<FinancePayrollFormField, string>>>({});
  const { createPayroll, previewPayroll } = useFinancePayrollMutations();
  const staffQ = useStaffList({ page: 1, pageSize: 100, isActive: true });
  const staffList = staffQ.data?.data ?? [];

  useEffect(() => {
    if (open) {
      setForm(emptyForm());
      setErrors({});
    }
  }, [open]);

  // Tự động tính lương từ WorkOrder thực tế khi chọn nhân viên + kỳ lương
  useEffect(() => {
    if (!open || !form.staffID || !form.payPeriod) return;
    const [y, m] = form.payPeriod.split("-").map(Number);
    previewPayroll.mutate(
      { staffId: form.staffID, year: y, month: m },
      {
        onSuccess: (res) => {
          const p = res.data;
          if (!p) return;
          setForm((f) => ({
            ...f,
            baseSalary: p.baseSalary,
            workingHours: p.workingHours,
            jobsCompleted: p.jobsCompleted,
            commissionAmount: p.commissionAmount,
            bonusAmount: p.bonusAmount,
          }));
        },
        // Nhân viên không phải kỹ thuật viên / chưa có bậc lương -> giữ giá trị nhập tay
        onError: () => {},
      }
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, form.staffID, form.payPeriod]);

  const set = <K extends keyof PayrollRequest>(k: K, v: PayrollRequest[K]) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((prev) => ({ ...prev, [k]: undefined }));
  };

  const netSalary = form.baseSalary + form.bonusAmount + form.commissionAmount - form.deductionAmount - form.taxAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validateFinancePayrollForm(form);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    try {
      await createPayroll.mutateAsync({ ...form, payPeriod: `${form.payPeriod}-01` });
      notify.success("Tạo phiếu lương thành công");
      onClose();
    } catch {
      // interceptor đã hiện toast lỗi
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Tạo phiếu lương"
      size="lg"
      footer={
        <div className="flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            disabled={createPayroll.isPending}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
            <span>Huỷ</span>
          </button>
          <button
            type="submit"
            form="finance-payroll-form"
            disabled={createPayroll.isPending}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Plus className="h-4 w-4" />
            <span>{createPayroll.isPending ? "Đang tạo..." : "Tạo phiếu lương"}</span>
          </button>
        </div>
      }
    >
      <form id="finance-payroll-form" onSubmit={handleSubmit} noValidate className="space-y-3">
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">
            Nhân viên <span className="text-red-500">*</span>
          </label>
          <select
            value={form.staffID || ""}
            onChange={(e) => set("staffID", Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-400 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="">-- Chọn nhân viên --</option>
            {staffList.map((s) => (
              <option key={s.staffID ?? s.id} value={s.staffID ?? s.id}>
                {s.fullName} ({s.staffCode})
              </option>
            ))}
          </select>
          {errors.staffID && <p className="mt-1 text-xs text-red-500 dark:text-red-200">{errors.staffID}</p>}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">Kỳ lương</label>
          <input
            type="month"
            value={form.payPeriod}
            onChange={(e) => set("payPeriod", e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-400 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          />
          {errors.payPeriod && <p className="mt-1 text-xs text-red-500 dark:text-red-200">{errors.payPeriod}</p>}
          {previewPayroll.isPending && (
            <p className="mt-1 text-xs text-slate-400">Đang tính lương từ dữ liệu công việc thực tế...</p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          {[
            { label: "Lương cơ bản", key: "baseSalary" as const, required: true },
            { label: "Giờ làm việc", key: "workingHours" as const },
            { label: "Giờ tăng ca", key: "overtimeHours" as const },
            { label: "Công việc hoàn thành", key: "jobsCompleted" as const },
            { label: "Hoa hồng", key: "commissionAmount" as const },
            { label: "Thưởng", key: "bonusAmount" as const },
            { label: "Khấu trừ", key: "deductionAmount" as const },
            { label: "Thuế", key: "taxAmount" as const },
          ].map(({ label, key, required }) => (
            <div key={key}>
              <label className="mb-1 block text-xs font-medium text-slate-600 dark:text-slate-300">
                {label}{required && <span className="text-red-500"> *</span>}
              </label>
              <input
                type="number"
                min={0}
                value={form[key]}
                onChange={(e) => set(key, Number(e.target.value))}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-400 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
              />
              {errors[key] && <p className="mt-1 text-xs text-red-500 dark:text-red-200">{errors[key]}</p>}
            </div>
          ))}
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">Ghi chú</label>
          <textarea
            rows={2}
            value={form.notes ?? ""}
            onChange={(e) => set("notes", e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-400 focus:outline-none dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>

        {/* Net salary preview */}
        <div className="rounded-lg bg-blue-50 p-3 dark:bg-blue-900/30">
          <p className="text-xs text-slate-500 dark:text-slate-400">Thực nhận = Lương CB + Thưởng + Hoa hồng - Khấu trừ - Thuế</p>
          <p className={`mt-1 text-xl font-bold ${netSalary >= 0 ? "text-blue-700 dark:text-blue-300" : "text-red-500 dark:text-red-200"}`}>
            {fmt(netSalary)}
          </p>
        </div>
      </form>
    </Modal>
  );
}
