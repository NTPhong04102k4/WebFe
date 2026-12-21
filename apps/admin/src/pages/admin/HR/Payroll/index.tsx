import { CheckCircle2, ChevronLeft, ChevronRight, Plus, Save, X } from "lucide-react";
import { EmptyState, Input, Modal, DataTable } from "@ntphong04102k4/core-sdk";
import { usePayrollHandler } from "./usePayrollHandler";

export default function AdminPayrollPage() {
  const h = usePayrollHandler();

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-300 bg-white p-4 dark:border-slate-600 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">Bảng lương</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">Quản lý bảng lương theo nhân sự và kỳ lương</p>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            onClick={h.openCreate}
          >
            <Plus className="h-4 w-4" />
            Tạo bảng lương
          </button>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            label="Mã nhân sự"
            value={h.staffId}
            onChange={(e) => { h.setStaffId(e.target.value); h.setPage(1); }}
            placeholder="Lọc theo mã nhân sự"
          />
          <Input
            label="Kỳ lương"
            type="month"
            value={h.period}
            onChange={(e) => { h.setPeriod(e.target.value); h.setPage(1); }}
          />
        </div>
      </div>

      {h.error ? (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-700 dark:bg-red-900/40 dark:text-red-200">
          Không lấy được danh sách bảng lương.
        </div>
      ) : h.payrolls.length === 0 && !h.isLoading ? (
        <div className="rounded-xl border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900">
          <EmptyState title="Không có bảng lương" description="Chưa có bảng lương phù hợp." />
        </div>
      ) : (
        <DataTable data={h.payrolls} columns={h.columns} loading={h.isLoading} getRowId={(row) => String(row.payrollID)} />
      )}

      <div className="flex items-center justify-between rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-700 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300">
        <span>Trang {h.data?.page ?? h.page} · {h.data?.totalCount ?? 0} kết quả</span>
        <div className="flex gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-800"
            disabled={h.page <= 1}
            onClick={() => h.setPage(h.page - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
            Trước
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-800"
            disabled={(h.data?.data.length ?? 0) < 20}
            onClick={() => h.setPage(h.page + 1)}
          >
            Sau
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <Modal
        open={h.open}
        onClose={() => h.setOpen(false)}
        title="Tạo bảng lương"
        size="xl"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
              onClick={() => h.setOpen(false)}
            >
              <X className="h-4 w-4" />
              Hủy
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-60"
              onClick={h.save}
              disabled={h.isSaving}
            >
              <Save className="h-4 w-4" />
              Lưu
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Input
            label="Mã nhân sự"
            type="number"
            value={h.form.staffID}
            error={h.formErrors.staffID}
            onChange={(e) => {
              h.setForm({ ...h.form, staffID: Number(e.target.value) });
              h.clearFieldError("staffID");
            }}
          />
          <Input
            label="Kỳ lương"
            type="date"
            value={h.form.payPeriod.slice(0, 10)}
            error={h.formErrors.payPeriod}
            onChange={(e) => {
              h.setForm({ ...h.form, payPeriod: e.target.value });
              h.clearFieldError("payPeriod");
            }}
          />
          <Input
            label="Lương cơ bản"
            type="number"
            value={h.form.baseSalary}
            error={h.formErrors.baseSalary}
            onChange={(e) => {
              h.setForm({ ...h.form, baseSalary: Number(e.target.value) });
              h.clearFieldError("baseSalary");
            }}
          />
          <Input
            label="Giờ làm"
            type="number"
            value={h.form.workingHours}
            error={h.formErrors.workingHours}
            onChange={(e) => {
              h.setForm({ ...h.form, workingHours: Number(e.target.value) });
              h.clearFieldError("workingHours");
            }}
          />
          <Input
            label="Tăng ca"
            type="number"
            value={h.form.overtimeHours}
            error={h.formErrors.overtimeHours}
            onChange={(e) => {
              h.setForm({ ...h.form, overtimeHours: Number(e.target.value) });
              h.clearFieldError("overtimeHours");
            }}
          />
          <Input label="Số việc hoàn thành" type="number" value={h.form.jobsCompleted} onChange={(e) => h.setForm({ ...h.form, jobsCompleted: Number(e.target.value) })} />
          <Input label="Hoa hồng" type="number" value={h.form.commissionAmount} onChange={(e) => h.setForm({ ...h.form, commissionAmount: Number(e.target.value) })} />
          <Input label="Thưởng" type="number" value={h.form.bonusAmount} onChange={(e) => h.setForm({ ...h.form, bonusAmount: Number(e.target.value) })} />
          <Input label="Khấu trừ" type="number" value={h.form.deductionAmount} onChange={(e) => h.setForm({ ...h.form, deductionAmount: Number(e.target.value) })} />
          <Input label="Thuế" type="number" value={h.form.taxAmount} onChange={(e) => h.setForm({ ...h.form, taxAmount: Number(e.target.value) })} />
          <Input className="md:col-span-2" label="Ghi chú" value={h.form.notes ?? ""} onChange={(e) => h.setForm({ ...h.form, notes: e.target.value })} />
        </div>
      </Modal>

      <Modal
        open={Boolean(h.payOpen)}
        onClose={() => h.setPayOpen(null)}
        title="Thanh toán bảng lương"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
              onClick={() => h.setPayOpen(null)}
            >
              <X className="h-4 w-4" />
              Hủy
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm text-white hover:bg-emerald-700 disabled:opacity-60"
              onClick={h.markPaid}
              disabled={h.isMarkingPaid}
            >
              <CheckCircle2 className="h-4 w-4" />
              Xác nhận đã trả
            </button>
          </div>
        }
      >
        <p className="text-sm text-slate-700 dark:text-slate-200">
          Xác nhận thanh toán bảng lương cho {h.payOpen?.staffFullName || h.payOpen?.staffID}?
        </p>
      </Modal>
    </div>
  );
}
