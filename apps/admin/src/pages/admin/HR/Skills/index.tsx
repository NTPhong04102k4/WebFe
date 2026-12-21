import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Pencil, Plus, Save, Trash2, X } from "lucide-react";
import { notify, EmptyState, Input, Modal, DataTable, SelectField } from "@ntphong04102k4/core-sdk";

import { useHrSkillMutations, useHrSkills } from "@soldcars/shared/query/hr/useHrQueries";
import type {
  SkillRequest,
  SkillViewModel,
} from "@soldcars/shared/services/api/functions/hr/hr.types";
import { SKILL_CATEGORY_OPTIONS } from "@/common/utils/const";
import { validateSkillForm, type SkillFormField } from "@/common/validation/adminForms";

const emptyForm: SkillRequest = {
  skillCode: "",
  skillName: "",
  description: "",
  category: "",
  isActive: true,
};

export default function AdminHrSkillsPage() {
  const { data: skills = [], isLoading, error } = useHrSkills();
  const { createSkill, updateSkill, deleteSkill } = useHrSkillMutations();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<SkillViewModel | null>(null);
  const [form, setForm] = useState<SkillRequest>(emptyForm);
  const [formErrors, setFormErrors] = useState<Partial<Record<SkillFormField, string>>>({});
  const [search, setSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<SkillViewModel | null>(null);

  // Danh mục nhóm chuẩn dùng chung với BE: Web/Common/SkillCategories.cs
  const categoryOptions = SKILL_CATEGORY_OPTIONS;

  const filteredSkills = useMemo(() => {
    const keyword = search.trim().toLowerCase();
    if (!keyword) return skills;
    return skills.filter((skill) =>
      [skill.skillCode, skill.skillName, skill.category, skill.description]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(keyword)),
    );
  }, [search, skills]);

  const columns = useMemo<ColumnDef<SkillViewModel>[]>(
    () => [
      { accessorKey: "skillCode", header: "Mã" },
      { accessorKey: "skillName", header: "Tên kỹ năng" },
      {
        accessorKey: "category",
        header: "Nhóm",
        cell: ({ getValue }) => String(getValue() || "-"),
      },
      {
        accessorKey: "isActive",
        header: "Trạng thái",
        cell: ({ row }) => (row.original.isActive ? "Đang dùng" : "Tạm dừng"),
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
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-500 transition-colors hover:bg-red-50 dark:border-red-400/60 dark:bg-transparent dark:text-red-200 dark:hover:bg-red-900/60"
              onClick={() => setDeleteTarget(row.original)}
            >
              <Trash2 className="h-4 w-4" />
              Xoá
            </button>
          </div>
        ),
      },
    ],
    [],
  );

  const clearFieldError = (field: SkillFormField) => {
    setFormErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, category: categoryOptions[0]?.value ?? "" });
    setFormErrors({});
    setOpen(true);
  };

  const openEdit = (skill: SkillViewModel) => {
    setEditing(skill);
    setForm({
      skillCode: skill.skillCode,
      skillName: skill.skillName,
      description: skill.description ?? "",
      category: skill.category || (categoryOptions[0]?.value ?? ""),
      isActive: skill.isActive,
    });
    setFormErrors({});
    setOpen(true);
  };

  const close = () => setOpen(false);

  const save = async () => {
    const errors = validateSkillForm({
      skillCode: form.skillCode,
      skillName: form.skillName,
    });
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});
    try {
      const payload = {
        ...form,
        skillCode: form.skillCode.trim(),
        skillName: form.skillName.trim(),
      };
      if (editing) {
        await updateSkill.mutateAsync({ id: editing.skillID, body: payload });
        notify.success("Cập nhật kỹ năng thành công");
      } else {
        await createSkill.mutateAsync(payload);
        notify.success("Tạo kỹ năng thành công");
      }
      close();
    } catch {
      // interceptor đã hiện toast lỗi
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteSkill.mutateAsync(deleteTarget.skillID);
      notify.success("Đã xóa kỹ năng");
      setDeleteTarget(null);
    } catch {
      // interceptor đã hiện toast lỗi
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-300 bg-white p-4 dark:border-slate-600 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
              Quản lý kỹ năng
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Danh mục kỹ năng cho kỹ thuật viên
            </p>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            onClick={openCreate}
          >
            <Plus className="h-4 w-4" />
            Tạo kỹ năng
          </button>
        </div>
        <Input
          className="mt-4 sm:max-w-sm"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Tìm mã, tên, nhóm..."
        />
      </div>

      {error ? (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-700 dark:bg-red-900/40 dark:text-red-200">
          Không lấy được danh sách kỹ năng.
        </div>
      ) : filteredSkills.length === 0 && !isLoading ? (
        <div className="rounded-xl border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900">
          <EmptyState
            title="Không có kỹ năng"
            description="Chưa có kỹ năng phù hợp với bộ lọc."
          />
        </div>
      ) : (
        <DataTable
          data={filteredSkills}
          columns={columns}
          loading={isLoading}
          getRowId={(row) => String(row.skillID)}
        />
      )}

      <Modal
        open={open}
        onClose={close}
        title={editing ? "Sửa kỹ năng" : "Tạo kỹ năng"}
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
              onClick={close}
            >
              <X className="h-4 w-4" />
              Hủy
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700 disabled:opacity-60"
              onClick={save}
              disabled={createSkill.isPending || updateSkill.isPending}
            >
              <Save className="h-4 w-4" />
              Lưu
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            label="Mã kỹ năng"
            value={form.skillCode}
            error={formErrors.skillCode}
            onChange={(event) => {
              setForm({ ...form, skillCode: event.target.value });
              clearFieldError("skillCode");
            }}
            disabled={Boolean(editing)}
          />
          <Input
            label="Tên kỹ năng"
            value={form.skillName}
            error={formErrors.skillName}
            onChange={(event) => {
              setForm({ ...form, skillName: event.target.value });
              clearFieldError("skillName");
            }}
          />
          <SelectField
            label="Nhóm"
            hidePlaceholder
            value={form.category || categoryOptions[0]?.value}
            options={categoryOptions}
            onChange={(event) =>
              setForm({ ...form, category: event.target.value })
            }
          />
          <SelectField
            label="Trạng thái"
            value={form.isActive ? "true" : "false"}
            options={[
              { label: "Đang dùng", value: "true" },
              { label: "Tạm dừng", value: "false" },
            ]}
            onChange={(event) =>
              setForm({ ...form, isActive: event.target.value !== "false" })
            }
          />
          <Input
            className="md:col-span-2"
            label="Mô tả"
            value={form.description ?? ""}
            onChange={(event) =>
              setForm({ ...form, description: event.target.value })
            }
          />
        </div>
      </Modal>

      <Modal
        open={deleteTarget !== null}
        onClose={() => setDeleteTarget(null)}
        title="Xác nhận xóa kỹ năng"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
              onClick={() => setDeleteTarget(null)}
              disabled={deleteSkill.isPending}
            >
              <X className="h-4 w-4" />
              Hủy
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
              onClick={confirmDelete}
              disabled={deleteSkill.isPending}
            >
              <Trash2 className="h-4 w-4" />
              {deleteSkill.isPending ? "Đang xóa..." : "Xóa kỹ năng"}
            </button>
          </div>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Bạn có chắc muốn xóa kỹ năng{" "}
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {deleteTarget?.skillName}
          </span>
          ?
        </p>
      </Modal>
    </div>
  );
}
