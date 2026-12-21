import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { ChevronLeft, ChevronRight, Plus, Ticket, Trash2, X } from "lucide-react";
import { DataTable, Input, Modal, Select, notify, type SelectOption } from "@ntphong04102k4/core-sdk";
import { usePromoCodeMutations, usePromoCodes } from "@soldcars/shared/query/order/useOrderQueries";
import type { PromoCode, PromoCodeInput } from "@soldcars/shared/services/api/functions/orders/order.api";

const PAGE_SIZE = 20;

const fmtMoney = (v?: number | null) =>
  v == null ? "—" : new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(v);
const fmtDate = (v?: string | null) => (v ? new Date(v).toLocaleDateString("vi-VN") : "—");

const TYPE_OPTIONS: SelectOption[] = [
  { value: "Percent", label: "Phần trăm (%)" },
  { value: "Fixed", label: "Số tiền cố định (VNĐ)" },
];

function discountText(p: PromoCode) {
  return p.discountType === "Percent" ? `${p.discountValue}%` : fmtMoney(p.discountValue);
}

export default function AdminPromoCodesPage() {
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [deleting, setDeleting] = useState<PromoCode | null>(null);
  const { data, isLoading, error } = usePromoCodes(page, PAGE_SIZE);
  const { remove } = usePromoCodeMutations();

  const items = data?.data ?? [];
  const totalCount = data?.totalCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  const columns = useMemo<ColumnDef<PromoCode>[]>(
    () => [
      {
        accessorKey: "code",
        header: "Mã",
        cell: ({ row }) => (
          <div>
            <p className="font-mono font-semibold text-slate-800 dark:text-slate-100">{row.original.code}</p>
            {row.original.description && (
              <p className="text-xs text-slate-500 dark:text-slate-400">{row.original.description}</p>
            )}
          </div>
        ),
      },
      { id: "discount", header: "Giảm", cell: ({ row }) => discountText(row.original) },
      {
        id: "conditions",
        header: "Điều kiện",
        cell: ({ row }) => (
          <div className="text-xs text-slate-600 dark:text-slate-300">
            <p>Đơn tối thiểu: {fmtMoney(row.original.minOrderAmount)}</p>
            <p>Giảm tối đa: {fmtMoney(row.original.maxDiscountAmount)}</p>
          </div>
        ),
      },
      {
        id: "usage",
        header: "Đã dùng",
        cell: ({ row }) => `${row.original.usedCount}${row.original.usageLimit ? ` / ${row.original.usageLimit}` : ""}`,
      },
      {
        id: "validity",
        header: "Hiệu lực",
        cell: ({ row }) => (
          <span className="text-xs text-slate-600 dark:text-slate-300">
            {fmtDate(row.original.validFrom)} → {fmtDate(row.original.validTo)}
          </span>
        ),
      },
      {
        accessorKey: "isActive",
        header: "Trạng thái",
        cell: ({ getValue }) =>
          getValue<boolean>() ? (
            <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700 dark:bg-green-900/40 dark:text-green-300">Đang bật</span>
          ) : (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">Tắt</span>
          ),
      },
      {
        id: "actions",
        header: "",
        enableSorting: false,
        cell: ({ row }) => (
          <button
            type="button"
            onClick={() => setDeleting(row.original)}
            aria-label={`Xoá mã ${row.original.code}`}
            className="inline-flex items-center gap-1 rounded-lg border border-red-300 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-700 dark:text-red-300 dark:hover:bg-red-900/30"
          >
            <Trash2 className="h-3.5 w-3.5" /> Xoá
          </button>
        ),
      },
    ],
    []
  );

  const confirmDelete = () => {
    if (!deleting) return;
    remove.mutate(deleting.promoCodeID, {
      onSuccess: (res) => {
        if (res && res.success === false) return;
        notify.success(`Đã xoá mã ${deleting.code}`);
        setDeleting(null);
      },
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <Ticket className="h-6 w-6 text-blue-500" />
        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">Mã giảm giá</h1>
        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
          {totalCount} mã
        </span>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" /> Tạo mã
        </button>
      </div>
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Khách nhập mã khi đặt hàng; server tự kiểm tra hạn, lượt dùng, giá trị đơn tối thiểu và tính số tiền giảm.
      </p>

      {error ? (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-700 dark:bg-red-900/40 dark:text-red-200">
          Lỗi tải dữ liệu: {(error as Error).message}
        </div>
      ) : (
        <DataTable
          data={items}
          columns={columns}
          loading={isLoading}
          getRowId={(row) => String(row.promoCodeID)}
          emptyTitle="Chưa có mã giảm giá nào"
        />
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500 dark:text-slate-400">Trang {page} / {totalPages}</span>
          <div className="flex gap-2">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-40 dark:border-slate-600 dark:text-slate-200">
              <ChevronLeft className="h-4 w-4" /> Trước
            </button>
            <button type="button" disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-40 dark:border-slate-600 dark:text-slate-200">
              Sau <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      <CreatePromoModal open={createOpen} onClose={() => setCreateOpen(false)} />

      <Modal
        open={deleting !== null}
        title="Xoá mã giảm giá"
        onClose={() => setDeleting(null)}
        size="sm"
        footer={
          <div className="flex gap-2">
            <button type="button" onClick={() => setDeleting(null)} disabled={remove.isPending} className="flex-1 rounded-lg border border-slate-300 px-4 py-2 text-sm dark:border-slate-600 dark:text-slate-200">
              Huỷ
            </button>
            <button type="button" onClick={confirmDelete} disabled={remove.isPending} className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50">
              {remove.isPending ? "Đang xoá..." : "Xoá mã"}
            </button>
          </div>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Xoá mã <span className="font-mono font-semibold">{deleting?.code}</span>? Khách không áp dụng được mã này nữa. Đơn đã dùng mã giữ nguyên số tiền đã giảm.
        </p>
      </Modal>
    </div>
  );
}

const EMPTY: PromoCodeInput = {
  code: "",
  description: "",
  discountType: "Percent",
  discountValue: 0,
  minOrderAmount: null,
  maxDiscountAmount: null,
  usageLimit: null,
  validFrom: null,
  validTo: null,
};

const toNumberOrNull = (v: string) => (v.trim() === "" ? null : Number(v.replace(/[^\d.]/g, "")));

function CreatePromoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [form, setForm] = useState<PromoCodeInput>(EMPTY);
  const [submitted, setSubmitted] = useState(false);
  const { create } = usePromoCodeMutations();

  const set = <K extends keyof PromoCodeInput>(key: K, value: PromoCodeInput[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const errors = {
    code: !form.code.trim() ? "Nhập mã" : form.code.length > 50 ? "Tối đa 50 ký tự" : undefined,
    discountValue:
      !form.discountValue || form.discountValue <= 0
        ? "Giá trị phải lớn hơn 0"
        : form.discountType === "Percent" && form.discountValue > 100
          ? "Phần trăm tối đa 100"
          : undefined,
    validTo:
      form.validFrom && form.validTo && form.validTo < form.validFrom ? "Ngày kết thúc phải sau ngày bắt đầu" : undefined,
  };
  const hasError = Object.values(errors).some(Boolean);

  const close = () => {
    setForm(EMPTY);
    setSubmitted(false);
    onClose();
  };

  const submit = () => {
    setSubmitted(true);
    if (hasError) return;
    create.mutate(
      {
        ...form,
        code: form.code.trim().toUpperCase(),
        description: form.description?.trim() || undefined,
        validFrom: form.validFrom ? `${form.validFrom}T00:00:00` : null,
        validTo: form.validTo ? `${form.validTo}T23:59:59` : null,
      },
      {
        onSuccess: (res) => {
          if (res && res.success === false) return;
          notify.success("Đã tạo mã giảm giá");
          close();
        },
      }
    );
  };

  return (
    <Modal
      open={open}
      title="Tạo mã giảm giá"
      onClose={close}
      size="md"
      footer={
        <div className="flex gap-2">
          <button type="button" onClick={close} disabled={create.isPending} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm dark:border-slate-600 dark:text-slate-200">
            <X className="h-4 w-4" /> Huỷ
          </button>
          <button type="button" onClick={submit} disabled={create.isPending} className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50">
            <Plus className="h-4 w-4" /> {create.isPending ? "Đang tạo..." : "Tạo mã"}
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input label="Mã" value={form.code} onChange={(e) => set("code", e.target.value.toUpperCase())} error={submitted ? errors.code : undefined} placeholder="VD: TET2027" />
        <Select label="Kiểu giảm" options={TYPE_OPTIONS} value={form.discountType} onChange={(e) => set("discountType", e.target.value as "Percent" | "Fixed")} />
        <Input
          label={form.discountType === "Percent" ? "Giảm (%)" : "Giảm (VNĐ)"}
          inputMode="decimal"
          value={form.discountValue ? String(form.discountValue) : ""}
          onChange={(e) => set("discountValue", Number(e.target.value.replace(/[^\d.]/g, "")) || 0)}
          error={submitted ? errors.discountValue : undefined}
        />
        <Input label="Giảm tối đa (VNĐ, tuỳ chọn)" inputMode="numeric" value={form.maxDiscountAmount?.toString() ?? ""} onChange={(e) => set("maxDiscountAmount", toNumberOrNull(e.target.value))} />
        <Input label="Đơn tối thiểu (VNĐ, tuỳ chọn)" inputMode="numeric" value={form.minOrderAmount?.toString() ?? ""} onChange={(e) => set("minOrderAmount", toNumberOrNull(e.target.value))} />
        <Input label="Số lượt dùng tối đa (tuỳ chọn)" inputMode="numeric" value={form.usageLimit?.toString() ?? ""} onChange={(e) => set("usageLimit", toNumberOrNull(e.target.value))} />
        <Input label="Bắt đầu" type="date" value={form.validFrom ?? ""} onChange={(e) => set("validFrom", e.target.value || null)} />
        <Input label="Kết thúc" type="date" value={form.validTo ?? ""} onChange={(e) => set("validTo", e.target.value || null)} error={submitted ? errors.validTo : undefined} />
        <div className="sm:col-span-2">
          <Input label="Mô tả (tuỳ chọn)" value={form.description ?? ""} onChange={(e) => set("description", e.target.value.slice(0, 200))} />
        </div>
      </div>
    </Modal>
  );
}
