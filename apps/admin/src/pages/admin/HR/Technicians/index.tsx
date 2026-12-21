import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { ChevronLeft, ChevronRight, Pencil, Plus, Save, X } from "lucide-react";
import {
  notify,
  EmptyState,
  Input,
  MultiCombobox,
  DataTable,
  SelectField,
} from "@ntphong04102k4/core-sdk";

import { Modal } from "@soldcars/shared/components/core/Modal";
import { StaffPickerModal } from "@/components/common/StaffPickerModal";
import { useStaffDetail } from "@soldcars/shared/query/staff/useStaffQueries";
import {
  useHrTechnicianLevels,
  useHrTechnicianMutations,
  useHrTechniciansSearch,
} from "@soldcars/shared/query/hr/useHrQueries";
import type {
  TechnicianRequest,
  TechnicianViewModel,
} from "@soldcars/shared/services/api/functions/hr/hr.types";
import { dateOnlyFromApi, toLocalDateString } from "@soldcars/shared/common/utils/localDate";
import {
  validateTechnicianForm,
  type TechnicianFormField,
} from "@/common/validation/adminForms";

function parseCertifications(json?: string | null): string[] {
  if (!json) return [];
  try {
    const list = JSON.parse(json);
    return Array.isArray(list)
      ? list.filter((item) => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

const createEmptyForm = (): TechnicianRequest => ({
  staffID: 0,
  levelID: 0,
  hireDate: toLocalDateString(new Date()),
  certifications: "",
  notes: "",
  isActive: true,
});

export default function AdminTechniciansPage() {
  const [page, setPage] = useState(1);
  const [available, setAvailable] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<TechnicianViewModel | null>(null);
  const [form, setForm] = useState<TechnicianRequest>(createEmptyForm);
  const [formErrors, setFormErrors] = useState<Partial<Record<TechnicianFormField, string>>>({});
  const [certifications, setCertifications] = useState<string[]>([]);
  const [staffPickerOpen, setStaffPickerOpen] = useState(false);
  // const [confirmDelete, setConfirmDelete] =
  //   useState<TechnicianViewModel | null>(null);
  const params = {
    page,
    pageSize: 20,
    available: available === "" ? undefined : available === "true",
  };
  const { data, isLoading, error } = useHrTechniciansSearch(params);
  const { data: levels = [] } = useHrTechnicianLevels();
  // deleteTechnician không còn dùng do đã ẩn chức năng xóa kỹ thuật viên
  const { createTechnician, updateTechnician } =
    useHrTechnicianMutations();
  const { data: selectedStaff } = useStaffDetail(
    !editing && form.staffID > 0 ? form.staffID : null,
  );
  const technicians = data?.data ?? [];

  const columns = useMemo<ColumnDef<TechnicianViewModel>[]>(
    () => [
      {
        accessorKey: "staffFullName",
        header: "Nhân sự",
        cell: ({ row }) =>
          row.original.staffFullName || `Staff #${row.original.staffID}`,
      },
      {
        accessorKey: "staffEmail",
        header: "Email",
        cell: ({ getValue }) => String(getValue() || "-"),
      },
      {
        accessorKey: "levelName",
        header: "Cấp bậc",
        cell: ({ getValue }) => String(getValue() || "-"),
      },
      { accessorKey: "yearsOfExperience", header: "Kinh nghiệm (năm)" },
      { accessorKey: "currentWorkload", header: "Việc đang làm" },
      {
        accessorKey: "averageRating",
        header: "Đánh giá",
        cell: ({ getValue }) => String(getValue() || "-"),
      },
      {
        accessorKey: "isAvailable",
        header: "Sẵn sàng",
        cell: ({ row }) => (row.original.isAvailable ? "Rảnh" : "Bận"),
      },
      {
        id: "actions",
        header: "Hành động",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
              onClick={() => openEdit(row.original)}
            >
              <Pencil className="h-4 w-4" />
              Sửa
            </button>
            {/* Đã ẩn nút xóa kỹ thuật viên (xóa mềm - IsActive=false) */}
            {/* <button
              className="rounded-lg border border-red-300 px-3 py-1.5 text-sm text-red-600"
              onClick={() => setConfirmDelete(row.original)}
            >
              Xóa
            </button> */}
          </div>
        ),
      },
    ],
    [],
  );

  const clearFieldError = (field: TechnicianFormField) => {
    setFormErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const openCreate = () => {
    setEditing(null);
    setForm(createEmptyForm());
    setFormErrors({});
    setCertifications([]);
    setOpen(true);
  };

  const openEdit = (tech: TechnicianViewModel) => {
    setEditing(tech);
    setForm({
      staffID: tech.staffID,
      levelID: tech.levelID,
      hireDate: dateOnlyFromApi(tech.hireDate) || toLocalDateString(new Date()),
      certifications: tech.certifications ?? "",
      notes: tech.notes ?? "",
      isActive: tech.isActive,
    });
    setFormErrors({});
    setCertifications(parseCertifications(tech.certifications));
    setOpen(true);
  };

  const save = async () => {
    const errors = validateTechnicianForm({
      staffID: form.staffID,
      levelID: form.levelID,
      hireDate: form.hireDate,
    });
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});
    try {
      const payload = {
        ...form,
        hireDate: new Date(form.hireDate).toISOString(),
        certifications: JSON.stringify(certifications),
      };
      if (editing) {
        await updateTechnician.mutateAsync({
          id: editing.technicianID,
          body: payload,
        });
        notify.success("Cập nhật kỹ thuật viên thành công");
      } else {
        await createTechnician.mutateAsync(payload);
        notify.success("Tạo kỹ thuật viên thành công");
      }
      setOpen(false);
    } catch {
      // interceptor đã hiện toast lỗi
    }
  };

  // Đã ẩn chức năng xóa kỹ thuật viên
  // const remove = async (tech: TechnicianViewModel) => {
  //   try {
  //     await deleteTechnician.mutateAsync(tech.technicianID);
  //     notify.success("Đã xóa kỹ thuật viên");
  //     setConfirmDelete(null);
  //   } catch {
  //     // interceptor đã hiện toast lỗi
  //   }
  // };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-300 bg-white p-4 dark:border-slate-600 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
              Kỹ thuật viên
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Quản lý hồ sơ, khối lượng công việc và trạng thái sẵn sàng
            </p>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            onClick={openCreate}
          >
            <Plus className="h-4 w-4" />
            Tạo kỹ thuật viên
          </button>
        </div>
        <SelectField
          className="mt-4 sm:max-w-sm"
          label="Lọc trạng thái"
          value={available}
          placeholder="Tất cả"
          options={[
            { label: "Rảnh", value: "true" },
            { label: "Bận", value: "false" },
          ]}
          onChange={(event) => {
            setAvailable(event.target.value);
            setPage(1);
          }}
        />
      </div>

      {error ? (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-700 dark:bg-red-900/40 dark:text-red-200">
          Không thể tải danh sách kỹ thuật viên. Vui lòng thử lại.
        </div>
      ) : technicians.length === 0 && !isLoading ? (
        <div className="rounded-xl border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900">
          <EmptyState
            title="Chưa có kỹ thuật viên"
            description="Chưa có kỹ thuật viên phù hợp với bộ lọc hiện tại."
          />
        </div>
      ) : (
        <DataTable
          data={technicians}
          columns={columns}
          loading={isLoading}
          getRowId={(row) => String(row.technicianID)}
        />
      )}

      <div className="flex items-center justify-between rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-700 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-300">
        <span>
          Trang {data?.page ?? page} — {data?.totalCount ?? 0} kỹ thuật viên
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-800"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
            Trước
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-800"
            disabled={(data?.data.length ?? 0) < 20}
            onClick={() => setPage(page + 1)}
          >
            Sau
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Sửa kỹ thuật viên" : "Tạo kỹ thuật viên"}
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
              onClick={() => setOpen(false)}
            >
              <X className="h-4 w-4" />
              Huỷ
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-60"
              onClick={save}
              disabled={
                createTechnician.isPending || updateTechnician.isPending
              }
            >
              <Save className="h-4 w-4" />
              Lưu
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {editing ? (
            <Input
              label="Nhân sự"
              value={editing.staffFullName || `Staff #${editing.staffID}`}
              disabled
            />
          ) : (
            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-100">
                Nhân sự
              </label>
              <button
                type="button"
                className={`flex w-full items-center justify-between rounded-lg border-2 bg-white px-3 py-1.5 text-left text-sm dark:bg-slate-900 ${
                  formErrors.staffID
                    ? "border-red-500 dark:border-red-500"
                    : "border-slate-400 dark:border-slate-500"
                }`}
                onClick={() => setStaffPickerOpen(true)}
              >
                <span
                  className={
                    form.staffID ? "" : "text-slate-500 dark:text-slate-400"
                  }
                >
                  {form.staffID
                    ? (selectedStaff?.fullName ?? `Staff #${form.staffID}`)
                    : "Chọn nhân viên..."}
                </span>
              </button>
              {formErrors.staffID ? (
                <p className="mt-1 text-xs text-red-600" role="alert">
                  {formErrors.staffID}
                </p>
              ) : null}
            </div>
          )}
          <SelectField
            label="Cấp bậc"
            value={String(form.levelID || "")}
            placeholder="Chọn cấp bậc"
            error={formErrors.levelID}
            options={levels.map((level) => ({
              label: level.levelName,
              value: String(level.levelID),
            }))}
            onChange={(event) => {
              setForm({ ...form, levelID: Number(event.target.value) });
              clearFieldError("levelID");
            }}
          />
          <Input
            label="Ngày vào làm"
            type="date"
            value={form.hireDate.slice(0, 10)}
            error={formErrors.hireDate}
            onChange={(event) => {
              setForm({ ...form, hireDate: event.target.value });
              clearFieldError("hireDate");
            }}
          />
          {editing && (
            <div className="space-y-1">
              <label className="block text-sm font-medium text-slate-800 dark:text-slate-100">
                Trạng thái sẵn sàng
              </label>
              <div className="rounded-lg border-2 border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {editing.isAvailable ? "Rảnh" : "Bận"}
              </div>
            </div>
          )}
          <SelectField
            label="Trạng thái hoạt động"
            value={form.isActive ? "true" : "false"}
            options={[
              { label: "Đang dùng", value: "true" },
              { label: "Tạm dừng", value: "false" },
            ]}
            onChange={(event) =>
              setForm({ ...form, isActive: event.target.value !== "false" })
            }
          />
          <MultiCombobox
            className="md:col-span-2"
            label="Chứng chỉ"
            options={[]}
            value={certifications}
            onChange={setCertifications}
            allowCreate
            placeholder="Nhập tên chứng chỉ và nhấn Enter"
          />
          <Input
            label="Ghi chú"
            className="md:col-span-2"
            value={form.notes ?? ""}
            onChange={(event) =>
              setForm({ ...form, notes: event.target.value })
            }
          />
        </div>
      </Modal>

      <StaffPickerModal
        open={staffPickerOpen}
        selected={form.staffID ? [form.staffID] : []}
        onConfirm={(ids) => {
          setForm({ ...form, staffID: ids[0] ?? 0 });
          clearFieldError("staffID");
          setStaffPickerOpen(false);
        }}
        onClose={() => setStaffPickerOpen(false)}
      />

      {/* Confirm xóa kỹ thuật viên - đã ẩn chức năng xóa */}
      {/* {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white shadow-xl dark:bg-slate-900">
            <div className="px-6 py-5">
              <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                Xác nhận xóa kỹ thuật viên
              </h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Bạn có chắc muốn xóa kỹ thuật viên{" "}
                <span className="font-semibold text-slate-900 dark:text-slate-100">
                  {confirmDelete.staffFullName || `#${confirmDelete.staffID}`}
                </span>
                ? Hành động này không thể hoàn tác.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-slate-200 px-6 py-3 dark:border-slate-700">
              <button
                className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                onClick={() => setConfirmDelete(null)}
                disabled={deleteTechnician.isPending}
              >
                Huỷ
              </button>
              <button
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
                disabled={deleteTechnician.isPending}
                onClick={() => remove(confirmDelete)}
              >
                {deleteTechnician.isPending ? "Đang xóa..." : "Xóa"}
              </button>
            </div>
          </div>
        </div>
      )} */}
    </div>
  );
}
