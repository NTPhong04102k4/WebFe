import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Pencil, Plus, Save, Trash2, X } from "lucide-react";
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
  useInsuranceMutations,
  useInsurancePackages,
} from "@soldcars/shared/query/insurance/useInsuranceQueries";
import type {
  InsurancePackageRequest,
  InsurancePackageViewModel,
} from "@soldcars/shared/services/api/functions/insurance/insurance.types";
import { formatCurrency } from "@soldcars/shared/common/utils/formatCurrency";
import {
  packageTypeLabel,
  pricingDescription,
} from "@soldcars/shared/common/utils/insuranceStatus";
import {
  validateInsurancePackageForm,
  type InsurancePackageFormField,
} from "@/common/validation/adminForms";

type PackageFormState = {
  companyID: number;
  packageCode: string;
  packageName: string;
  packageType: string;
  description: string;
  coverageAmount: number;
  basePremium: number;
  duration_months: number;
  pricingMethod: "Fixed" | "Rate";
  premiumRatePct: string;
  minPremium: string;
  commissionRatePct: string;
  isCompulsory: boolean;
  isActive: boolean;
};

const emptyForm: PackageFormState = {
  companyID: 0,
  packageCode: "",
  packageName: "",
  packageType: "TNDS",
  description: "",
  coverageAmount: 0,
  basePremium: 0,
  duration_months: 12,
  pricingMethod: "Fixed",
  premiumRatePct: "",
  minPremium: "",
  commissionRatePct: "0",
  isCompulsory: false,
  isActive: true,
};

export default function AdminInsurancePackagesPage() {
  const [companyId, setCompanyId] = useState("");
  const {
    data: packages = [],
    isLoading,
    error,
  } = useInsurancePackages(companyId ? Number(companyId) : undefined);
  const { data: companies = [] } = useInsuranceCompanies();
  const { createPackage, updatePackage, deletePackage } =
    useInsuranceMutations();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<InsurancePackageViewModel | null>(
    null
  );
  const [form, setForm] = useState<PackageFormState>(emptyForm);
  const [formErrors, setFormErrors] = useState<
    Partial<Record<InsurancePackageFormField, string>>
  >({});
  const [deleteTarget, setDeleteTarget] =
    useState<InsurancePackageViewModel | null>(null);

  const companyOptions = companies.map((company) => ({
    label: company.companyName,
    value: String(company.companyID),
  }));

  const clearFieldError = (field: InsurancePackageFormField) => {
    setFormErrors((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev
    );
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ ...emptyForm, companyID: companyId ? Number(companyId) : 0 });
    setFormErrors({});
    setOpen(true);
  };

  const openEdit = (item: InsurancePackageViewModel) => {
    setEditing(item);
    setForm({
      companyID: item.companyID,
      packageCode: item.packageCode,
      packageName: item.packageName,
      packageType: item.packageType,
      description: item.description ?? "",
      coverageAmount: item.coverageAmount,
      basePremium: item.basePremium,
      duration_months: item.duration_months,
      pricingMethod: item.pricingMethod === "Rate" ? "Rate" : "Fixed",
      premiumRatePct:
        item.premiumRatePct != null ? String(item.premiumRatePct) : "",
      minPremium: item.minPremium != null ? String(item.minPremium) : "",
      commissionRatePct:
        item.commissionRatePct != null ? String(item.commissionRatePct) : "0",
      isCompulsory: Boolean(item.isCompulsory),
      isActive: item.isActive,
    });
    setFormErrors({});
    setOpen(true);
  };

  const columns = useMemo<ColumnDef<InsurancePackageViewModel>[]>(
    () => [
      { accessorKey: "packageCode", header: "Mã gói" },
      {
        accessorKey: "packageName",
        header: "Tên gói",
        cell: ({ row }) => (
          <div>
            <div className="font-medium">{row.original.packageName}</div>
            {row.original.isCompulsory && (
              <span className="mt-0.5 inline-block rounded bg-amber-100 px-1.5 py-0.5 text-xs font-medium text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                Bắt buộc
              </span>
            )}
          </div>
        ),
      },
      {
        accessorKey: "companyName",
        header: "Công ty",
        cell: ({ getValue }) => String(getValue() || "—"),
      },
      {
        accessorKey: "packageType",
        header: "Loại",
        cell: ({ row }) => packageTypeLabel(row.original.packageType) || "—",
      },
      {
        accessorKey: "coverageAmount",
        header: "Số tiền bảo hiểm",
        cell: ({ getValue }) => formatCurrency(Number(getValue() || 0)),
      },
      {
        id: "pricing",
        header: "Biểu phí",
        cell: ({ row }) => pricingDescription(row.original),
      },
      {
        accessorKey: "commissionRatePct",
        header: "Hoa hồng",
        cell: ({ row }) =>
          row.original.commissionRatePct != null
            ? `${row.original.commissionRatePct}%`
            : "—",
      },
      {
        accessorKey: "duration_months",
        header: "Thời hạn",
        cell: ({ getValue }) => `${Number(getValue() || 0)} tháng`,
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
              <Pencil className="h-3.5 w-3.5" />
              <span>Sửa</span>
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-500 transition-colors hover:bg-red-50 dark:border-red-400/60 dark:bg-transparent dark:text-red-200 dark:hover:bg-red-900/60"
              onClick={() => setDeleteTarget(row.original)}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Xoá</span>
            </button>
          </div>
        ),
      },
    ],
    []
  );

  const save = async () => {
    const parsedRate =
      form.premiumRatePct.trim() === "" ? null : Number(form.premiumRatePct);
    const parsedMinPremium =
      form.minPremium.trim() === "" ? null : Number(form.minPremium);
    const parsedCommission =
      form.commissionRatePct.trim() === ""
        ? 0
        : Number(form.commissionRatePct);

    const errors = validateInsurancePackageForm({
      companyID: form.companyID,
      packageCode: form.packageCode,
      packageName: form.packageName,
      coverageAmount: form.coverageAmount,
      basePremium: form.basePremium,
      duration_months: form.duration_months,
      pricingMethod: form.pricingMethod,
      premiumRatePct: parsedRate,
      minPremium: parsedMinPremium,
      commissionRatePct: parsedCommission,
    });
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }
    setFormErrors({});

    const payload: InsurancePackageRequest = {
      companyID: form.companyID,
      packageCode: form.packageCode.trim(),
      packageName: form.packageName.trim(),
      packageType: form.packageType,
      description: form.description.trim() || null,
      coverageAmount: form.coverageAmount,
      basePremium: form.pricingMethod === "Rate" ? 0 : form.basePremium,
      duration_months: form.duration_months,
      pricingMethod: form.pricingMethod,
      premiumRatePct: form.pricingMethod === "Rate" ? parsedRate : null,
      minPremium: form.pricingMethod === "Rate" ? parsedMinPremium : null,
      commissionRatePct: parsedCommission,
      isCompulsory: form.isCompulsory,
      isActive: form.isActive,
    };

    try {
      if (editing) {
        await updatePackage.mutateAsync({
          id: editing.packageID,
          body: payload,
        });
        notify.success("Cập nhật gói bảo hiểm thành công.");
      } else {
        await createPackage.mutateAsync(payload);
        notify.success("Tạo gói bảo hiểm thành công.");
      }
      setOpen(false);
    } catch {
      // interceptor đã hiện toast lỗi
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deletePackage.mutateAsync(deleteTarget.packageID);
      notify.success("Đã xoá gói bảo hiểm.");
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
              Gói bảo hiểm
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Quản lý sản phẩm bảo hiểm, biểu phí và tỷ lệ hoa hồng đối tác
            </p>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500"
            onClick={openCreate}
          >
            <Plus className="h-4 w-4" />
            <span>Tạo gói</span>
          </button>
        </div>
        <SelectField
          className="mt-4 sm:max-w-sm"
          label="Công ty"
          value={companyId}
          placeholder="Tất cả công ty"
          options={companyOptions}
          onChange={(event) => setCompanyId(event.target.value)}
        />
      </div>

      {error ? (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-700 dark:bg-red-900/40 dark:text-red-200">
          Không lấy được danh sách gói bảo hiểm.
        </div>
      ) : packages.length === 0 && !isLoading ? (
        <div className="rounded-xl border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900">
          <EmptyState
            title="Không có gói bảo hiểm"
            description="Chưa có gói bảo hiểm phù hợp."
          />
        </div>
      ) : (
        <DataTable
          data={packages}
          columns={columns}
          loading={isLoading}
          getRowId={(row) => String(row.packageID)}
        />
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Sửa gói bảo hiểm" : "Tạo gói bảo hiểm"}
        size="xl"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
              onClick={() => setOpen(false)}
            >
              <X className="h-4 w-4" />
              <span>Huỷ</span>
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
              onClick={() => void save()}
              disabled={createPackage.isPending || updatePackage.isPending}
            >
              <Save className="h-4 w-4" />
              <span>Lưu</span>
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <SelectField
            label="Công ty"
            value={String(form.companyID || "")}
            placeholder="Chọn công ty"
            error={formErrors.companyID}
            options={companyOptions}
            onChange={(event) => {
              setForm({ ...form, companyID: Number(event.target.value) });
              clearFieldError("companyID");
            }}
          />
          <Input
            label="Mã gói"
            value={form.packageCode}
            error={formErrors.packageCode}
            disabled={Boolean(editing)}
            onChange={(event) => {
              setForm({ ...form, packageCode: event.target.value });
              clearFieldError("packageCode");
            }}
          />
          <Input
            label="Tên gói"
            value={form.packageName}
            error={formErrors.packageName}
            onChange={(event) => {
              setForm({ ...form, packageName: event.target.value });
              clearFieldError("packageName");
            }}
          />
          <SelectField
            label="Loại gói"
            value={form.packageType}
            options={[
              { label: "TNDS bắt buộc", value: "TNDS" },
              { label: "Vật chất thân vỏ", value: "ThanVo" },
              { label: "Tai nạn người ngồi trên xe", value: "TaiNan" },
              { label: "Toàn diện", value: "ToanDien" },
            ]}
            onChange={(event) =>
              setForm({ ...form, packageType: event.target.value })
            }
          />
          <SelectField
            label="Cách tính phí"
            value={form.pricingMethod}
            options={[
              { label: "Cố định", value: "Fixed" },
              { label: "Theo tỷ lệ giá trị xe", value: "Rate" },
            ]}
            onChange={(event) => {
              const nextMethod =
                event.target.value === "Rate" ? "Rate" : "Fixed";
              setForm({ ...form, pricingMethod: nextMethod });
              setFormErrors((prev) => ({
                ...prev,
                basePremium: undefined,
                premiumRatePct: undefined,
                minPremium: undefined,
              }));
            }}
          />
          <Input
            label="Số tiền bảo hiểm (VNĐ)"
            type="number"
            value={form.coverageAmount}
            error={formErrors.coverageAmount}
            onChange={(event) => {
              setForm({ ...form, coverageAmount: Number(event.target.value) });
              clearFieldError("coverageAmount");
            }}
          />

          {form.pricingMethod === "Fixed" ? (
            <Input
              label="Phí niêm yết (VNĐ)"
              type="number"
              value={form.basePremium}
              error={formErrors.basePremium}
              onChange={(event) => {
                setForm({ ...form, basePremium: Number(event.target.value) });
                clearFieldError("basePremium");
              }}
            />
          ) : (
            <>
              <Input
                label="Tỷ lệ phí (%)"
                type="number"
                step="0.01"
                placeholder="Ví dụ: 1.4"
                value={form.premiumRatePct}
                error={formErrors.premiumRatePct}
                onChange={(event) => {
                  setForm({ ...form, premiumRatePct: event.target.value });
                  clearFieldError("premiumRatePct");
                }}
              />
              <Input
                label="Phí tối thiểu (VNĐ)"
                type="number"
                placeholder="Không bắt buộc"
                value={form.minPremium}
                error={formErrors.minPremium}
                onChange={(event) => {
                  setForm({ ...form, minPremium: event.target.value });
                  clearFieldError("minPremium");
                }}
              />
            </>
          )}

          <Input
            label="Hoa hồng (%)"
            type="number"
            step="0.1"
            value={form.commissionRatePct}
            error={formErrors.commissionRatePct}
            onChange={(event) => {
              setForm({ ...form, commissionRatePct: event.target.value });
              clearFieldError("commissionRatePct");
            }}
          />
          <Input
            label="Thời hạn (tháng)"
            type="number"
            value={form.duration_months}
            error={formErrors.duration_months}
            onChange={(event) => {
              setForm({ ...form, duration_months: Number(event.target.value) });
              clearFieldError("duration_months");
            }}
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
          <label className="flex items-center gap-2 self-end pb-2 text-sm font-medium text-slate-700 dark:text-slate-200">
            <input
              type="checkbox"
              checked={form.isCompulsory}
              onChange={(event) =>
                setForm({ ...form, isCompulsory: event.target.checked })
              }
              className="h-4 w-4 rounded border-slate-300 accent-blue-600 dark:border-slate-600"
            />
            Bảo hiểm bắt buộc
          </label>
          <Input
            className="md:col-span-3"
            label="Mô tả"
            value={form.description}
            onChange={(event) =>
              setForm({ ...form, description: event.target.value })
            }
          />
        </div>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Xác nhận xoá gói bảo hiểm"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
              onClick={() => setDeleteTarget(null)}
              disabled={deletePackage.isPending}
            >
              <X className="h-4 w-4" />
              <span>Huỷ</span>
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600 disabled:opacity-50 dark:bg-red-500 dark:hover:bg-red-400"
              onClick={() => void confirmDelete()}
              disabled={deletePackage.isPending}
            >
              <Trash2 className="h-4 w-4" />
              <span>{deletePackage.isPending ? "Đang xoá..." : "Xoá"}</span>
            </button>
          </div>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Bạn có chắc muốn xoá gói{" "}
          <strong className="text-slate-900 dark:text-slate-100">
            {deleteTarget?.packageName}
          </strong>{" "}
          không?
        </p>
      </Modal>
    </div>
  );
}
