import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import {
  DataTable,
  EmptyState,
  Input,
  Modal,
  SelectField,
  notify,
} from "@ntphong04102k4/core-sdk";

import {
  useInsuranceCompanies,
  useInsuranceCompanyMutations,
} from "@soldcars/shared/query/insurance/useInsuranceQueries";
import type {
  InsuranceCompanyRequest,
  InsuranceCompanyViewModel,
} from "@soldcars/shared/services/api/functions/insurance/insurance.types";
import {
  validateInsuranceCompanyForm,
  type InsuranceCompanyFormField,
} from "@/common/validation/adminForms";

const emptyForm: InsuranceCompanyRequest = {
  companyCode: "",
  companyName: "",
  hotline: "",
  email: "",
  address: "",
  website: "",
  claimHotline: "",
  claimUrl: "",
  logo: null,
  isActive: true,
};

export default function AdminInsuranceCompaniesPage() {
  const { data: companies = [], isLoading, error } = useInsuranceCompanies();
  const { createCompany, updateCompany, deleteCompany } =
    useInsuranceCompanyMutations();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<InsuranceCompanyViewModel | null>(
    null
  );
  const [form, setForm] = useState<InsuranceCompanyRequest>(emptyForm);
  const [formErrors, setFormErrors] = useState<
    Partial<Record<InsuranceCompanyFormField, string>>
  >({});
  const [deleteTarget, setDeleteTarget] =
    useState<InsuranceCompanyViewModel | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return companies;
    return companies.filter((company) =>
      [
        company.companyCode,
        company.companyName,
        company.hotline,
        company.claimHotline,
        company.email,
        company.website,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(q))
    );
  }, [companies, search]);

  const clearFieldError = (field: InsuranceCompanyFormField) => {
    setFormErrors((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev
    );
  };

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setFormErrors({});
    setOpen(true);
  };

  const openEdit = (company: InsuranceCompanyViewModel) => {
    setEditing(company);
    setForm({
      companyCode: company.companyCode,
      companyName: company.companyName,
      hotline: company.hotline ?? "",
      email: company.email ?? "",
      address: company.address ?? "",
      website: company.website ?? "",
      claimHotline: company.claimHotline ?? "",
      claimUrl: company.claimUrl ?? "",
      logo: null,
      isActive: company.isActive,
    });
    setFormErrors({});
    setOpen(true);
  };

  const columns = useMemo<ColumnDef<InsuranceCompanyViewModel>[]>(
    () => [
      {
        accessorKey: "companyName",
        header: "Công ty",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
              {row.original.logoPath ? (
                <img
                  src={row.original.logoPath}
                  alt={row.original.companyName}
                  className="h-full w-full object-contain"
                />
              ) : null}
            </div>
            <div>
              <div className="font-semibold">{row.original.companyName}</div>
              <div className="text-xs text-slate-500">
                Mã: {row.original.companyCode}
              </div>
              {row.original.website && (
                <a
                  href={row.original.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-600 hover:underline"
                >
                  {row.original.website}
                </a>
              )}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "hotline",
        header: "Hotline",
        cell: ({ getValue }) => String(getValue() || "—"),
      },
      {
        id: "claimSupport",
        header: "Bồi thường hãng",
        cell: ({ row }) => {
          const { claimHotline, claimUrl } = row.original;
          if (!claimHotline && !claimUrl) return "—";
          return (
            <div className="text-xs space-y-0.5">
              {claimHotline && <div>Hotline: {claimHotline}</div>}
              {claimUrl && (
                <a
                  href={claimUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline"
                >
                  Cổng bồi thường
                </a>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "email",
        header: "Email",
        cell: ({ getValue }) => String(getValue() || "—"),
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
              className="rounded-lg border px-3 py-1.5 text-sm"
              onClick={() => openEdit(row.original)}
            >
              Sửa
            </button>
            <button
              type="button"
              className="rounded-lg border border-red-300 px-3 py-1.5 text-sm text-red-600"
              onClick={() => setDeleteTarget(row.original)}
            >
              Xoá
            </button>
          </div>
        ),
      },
    ],
    []
  );

  const save = async () => {
    const errors = validateInsuranceCompanyForm({
      companyCode: form.companyCode,
      companyName: form.companyName,
      email: form.email,
      hotline: form.hotline,
      website: form.website,
      claimHotline: form.claimHotline,
      claimUrl: form.claimUrl,
    });
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});
    const payload: InsuranceCompanyRequest = {
      ...form,
      companyCode: form.companyCode.trim(),
      companyName: form.companyName.trim(),
      email: (form.email ?? "").trim(),
      hotline: (form.hotline ?? "").trim(),
      address: (form.address ?? "").trim(),
      website: (form.website ?? "").trim(),
      claimHotline: (form.claimHotline ?? "").trim(),
      claimUrl: (form.claimUrl ?? "").trim(),
    };
    try {
      if (editing) {
        await updateCompany.mutateAsync({
          id: editing.companyID,
          body: payload,
        });
        notify.success("Cập nhật công ty bảo hiểm thành công.");
      } else {
        await createCompany.mutateAsync(payload);
        notify.success("Tạo công ty bảo hiểm thành công.");
      }
      setOpen(false);
    } catch {
      // interceptor đã hiện toast lỗi
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteCompany.mutateAsync(deleteTarget.companyID);
      notify.success("Đã xoá công ty bảo hiểm.");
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
              Công ty bảo hiểm
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Quản lý đối tác cung cấp bảo hiểm và thông tin bồi thường của hãng
            </p>
          </div>
          <button
            type="button"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white"
            onClick={openCreate}
          >
            Tạo công ty
          </button>
        </div>
        <Input
          className="mt-4 sm:max-w-sm"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Tìm mã, tên, hotline, email..."
        />
      </div>

      {error ? (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">
          Không lấy được danh sách công ty bảo hiểm.
        </div>
      ) : filtered.length === 0 && !isLoading ? (
        <div className="rounded-xl border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900">
          <EmptyState
            title="Không có công ty"
            description="Chưa có công ty bảo hiểm phù hợp."
          />
        </div>
      ) : (
        <DataTable
          data={filtered}
          columns={columns}
          loading={isLoading}
          getRowId={(row) => String(row.companyID)}
        />
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Sửa công ty bảo hiểm" : "Tạo công ty bảo hiểm"}
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="rounded-lg border px-4 py-2 text-sm"
              onClick={() => setOpen(false)}
            >
              Huỷ
            </button>
            <button
              type="button"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white"
              onClick={() => void save()}
              disabled={createCompany.isPending || updateCompany.isPending}
            >
              Lưu
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Input
            label="Mã công ty"
            value={form.companyCode}
            error={formErrors.companyCode}
            disabled={Boolean(editing)}
            onChange={(event) => {
              setForm({ ...form, companyCode: event.target.value });
              clearFieldError("companyCode");
            }}
          />
          <Input
            label="Tên công ty"
            value={form.companyName}
            error={formErrors.companyName}
            onChange={(event) => {
              setForm({ ...form, companyName: event.target.value });
              clearFieldError("companyName");
            }}
          />
          <Input
            label="Hotline"
            value={form.hotline ?? ""}
            error={formErrors.hotline}
            onChange={(event) => {
              setForm({ ...form, hotline: event.target.value });
              clearFieldError("hotline");
            }}
          />
          <Input
            label="Email"
            type="email"
            value={form.email ?? ""}
            error={formErrors.email}
            onChange={(event) => {
              setForm({ ...form, email: event.target.value });
              clearFieldError("email");
            }}
          />
          <Input
            label="Website"
            type="url"
            placeholder="https://..."
            value={form.website ?? ""}
            error={formErrors.website}
            onChange={(event) => {
              setForm({ ...form, website: event.target.value });
              clearFieldError("website");
            }}
          />
          <Input
            label="Hotline bồi thường"
            value={form.claimHotline ?? ""}
            error={formErrors.claimHotline}
            onChange={(event) => {
              setForm({ ...form, claimHotline: event.target.value });
              clearFieldError("claimHotline");
            }}
          />
          <Input
            className="md:col-span-2"
            label="Link bồi thường"
            type="url"
            placeholder="https://..."
            value={form.claimUrl ?? ""}
            error={formErrors.claimUrl}
            onChange={(event) => {
              setForm({ ...form, claimUrl: event.target.value });
              clearFieldError("claimUrl");
            }}
          />
          <Input
            className="md:col-span-2"
            label="Địa chỉ"
            value={form.address ?? ""}
            onChange={(event) =>
              setForm({ ...form, address: event.target.value })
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
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Logo
            </span>
            <input
              type="file"
              accept="image/*"
              className="text-sm"
              onChange={(event) =>
                setForm({ ...form, logo: event.target.files?.[0] ?? null })
              }
            />
          </label>
        </div>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Xác nhận xoá công ty bảo hiểm"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="rounded-lg border px-4 py-2 text-sm"
              onClick={() => setDeleteTarget(null)}
              disabled={deleteCompany.isPending}
            >
              Huỷ
            </button>
            <button
              type="button"
              className="rounded-lg bg-red-600 px-4 py-2 text-sm text-white disabled:opacity-50"
              onClick={() => void confirmDelete()}
              disabled={deleteCompany.isPending}
            >
              {deleteCompany.isPending ? "Đang xoá..." : "Xoá"}
            </button>
          </div>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Bạn có chắc muốn xoá công ty{" "}
          <strong className="text-slate-900 dark:text-slate-100">
            {deleteTarget?.companyName}
          </strong>{" "}
          không?
        </p>
      </Modal>
    </div>
  );
}
