import { Controller, type UseFormReturn } from "react-hook-form";
import { Save, X } from "lucide-react";

import { Checkbox, Input, Modal } from "@ntphong04102k4/core-sdk";

import type { BrandFormValues } from "../customHookModule/useBrandManagement";
import type { BrandCarResponse } from "@soldcars/shared/shared/types/Reponse/Car";

type BrandFormModalProps = {
  open: boolean;
  editingBrand: BrandCarResponse | null;
  isSaving: boolean;
  form: UseFormReturn<BrandFormValues>;
  onClose: () => void;
  onSubmit: () => void;
};

export function BrandFormModal({
  open,
  editingBrand,
  isSaving,
  form,
  onClose,
  onSubmit,
}: BrandFormModalProps) {
  const {
    control,
    register,
    formState: { errors },
  } = form;

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={editingBrand ? "Chỉnh sửa hãng xe" : "Tạo hãng xe"}
      footer={
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg border-2 border-slate-400 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:border-slate-500 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 dark:focus:ring-blue-300/30"
            onClick={onClose}
          >
            <X className="h-4 w-4" />
            Hủy
          </button>
          <button
            type="submit"
            form="brand-form"
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:opacity-60 dark:bg-blue-500 dark:hover:bg-blue-400 dark:focus:ring-blue-300 dark:focus:ring-offset-slate-900"
          >
            <Save className="h-4 w-4" />
            {editingBrand ? "Lưu thay đổi" : "Tạo hãng"}
          </button>
        </div>
      }
    >
      <form id="brand-form" className="grid grid-cols-1 gap-4 md:grid-cols-2" onSubmit={onSubmit}>
        <Input
          label="Mã hãng"
          readOnly={Boolean(editingBrand)}
          error={errors.brandCode?.message}
          className="read-only:bg-slate-200 dark:read-only:bg-slate-800"
          {...register("brandCode", {
            required: "Vui lòng nhập mã hãng",
            setValueAs: (value) => String(value).trim(),
          })}
        />
        <Input
          label="Tên hãng"
          error={errors.brandName?.message}
          {...register("brandName", {
            required: "Vui lòng nhập tên hãng",
            setValueAs: (value) => String(value).trim(),
          })}
        />
        <Input label="Quốc gia" {...register("countryOrigin")} />
        <Input label="Website" {...register("website")} />
        <label className="flex flex-col gap-1 md:col-span-2">
          <span className="text-sm font-medium text-slate-800 dark:text-slate-100">Mô tả</span>
          <textarea
            className="min-h-[88px] rounded-lg border-2 border-slate-400 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/25 dark:border-slate-500 dark:bg-slate-900 dark:text-slate-100 dark:focus:border-blue-300 dark:focus:ring-blue-300/30"
            {...register("description")}
          />
        </label>
        <Controller
          name="isActive"
          control={control}
          render={({ field }) => (
            <div className="md:col-span-2">
              <Checkbox
                label="Đang sử dụng (bỏ chọn để ẩn / ngừng dùng hãng này)"
                checked={field.value}
                onChange={(event) => field.onChange(event.target.checked)}
              />
            </div>
          )}
        />
        <Controller
          name="logo"
          control={control}
          render={({ field: { onChange } }) => (
            <label className="flex flex-col gap-1 md:col-span-2">
              <span className="text-sm font-medium text-slate-800 dark:text-slate-100">Logo</span>
              <input
                type="file"
                accept="image/*"
                className="text-sm"
                onChange={(event) => onChange(event.target.files?.[0] ?? null)}
              />
            </label>
          )}
        />
      </form>
    </Modal>
  );
}
