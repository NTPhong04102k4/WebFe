import type { UseFormReturn } from "react-hook-form";
import { Plus, Save, X } from "lucide-react";

import { Input, Select, type SelectOption } from "@ntphong04102k4/core-sdk";
import type { FormValues } from "../useGarageHandler";
import shell from "../../account-shell.module.scss";

type Props = {
  form: UseFormReturn<FormValues>;
  editingId: number | null;
  brandOptions: SelectOption[];
  loadingBrands: boolean;
  isPending: boolean;
  onSubmit: (values: FormValues) => void;
  cancelEdit: () => void;
};

export function VehicleForm({
  form,
  editingId,
  brandOptions,
  loadingBrands,
  isPending,
  onSubmit,
  cancelEdit,
}: Props) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  return (
    <div className={shell.card}>
      <h3 className={shell.title} style={{ fontSize: "1rem" }}>
        {editingId != null ? "Sửa xe" : "Thêm xe mới"}
      </h3>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className={shell.grid}>
          <Input
            label="VIN"
            required
            error={errors.vin?.message}
            {...register("vin", { required: "Bắt buộc" })}
          />
          <Input
            label="Biển số"
            {...register("licensePlate")}
          />
          <Select
            label="Hãng"
            required
            options={brandOptions}
            placeholder="— Chọn —"
            disabled={loadingBrands}
            error={errors.brandID?.message}
            {...register("brandID", {
              valueAsNumber: true,
              validate: (v) => (v > 0 ? true : "Chọn hãng xe"),
            })}
          />
          <Input
            label="Dòng xe"
            required
            error={errors.modelName?.message}
            {...register("modelName", { required: "Bắt buộc" })}
          />
          <Input
            label="Năm SX"
            required
            type="number"
            min={1900}
            max={new Date().getFullYear() + 1}
            error={errors.modelYear?.message}
            {...register("modelYear", {
              valueAsNumber: true,
              min: { value: 1900, message: "Năm sản xuất từ 1900" },
              max: { value: new Date().getFullYear() + 1, message: "Năm sản xuất không hợp lệ" },
            })}
          />
          <Input
            label="Màu"
            {...register("color")}
          />
          <Input
            label="Km hiện tại"
            required
            type="number"
            min={0}
            error={errors.currentMileage?.message}
            {...register("currentMileage", {
              valueAsNumber: true,
              min: { value: 0, message: "Số km không được âm" },
            })}
          />
        </div>
        <div className={shell.btnRow}>
          <button
            type="submit"
            className={`${shell.btn} ${shell.primary} inline-flex items-center gap-1.5`}
            disabled={isPending}
          >
            {editingId != null ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editingId != null ? "Lưu thay đổi" : "Thêm xe"}
          </button>
          {editingId != null && (
            <button
              type="button"
              className={`${shell.btn} ${shell.secondary} inline-flex items-center gap-1.5`}
              onClick={cancelEdit}
            >
              <X className="h-4 w-4" />
              Hủy sửa
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
