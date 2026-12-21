import type { UseFormReturn } from "react-hook-form";
import { Save, X } from "lucide-react";

import { Input, Select, type SelectOption, Modal } from "@ntphong04102k4/core-sdk";
import type { StaffResponse } from "@soldcars/shared/services/api/functions/staff/staff.types";
import type { LocationResponse } from "@soldcars/shared/shared/types/Reponse/Location";
import { ActionButton } from "../../Workshop/workshopUi";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import {
  assignableRoleOptions,
  locationIdOf,
  roleNameOf,
  type LocationOption,
  type StaffForm,
} from "../staffHelpers";

type Props = {
  open: boolean;
  editing: StaffResponse | null;
  locations: LocationResponse[];
  locationsLoading: boolean;
  form: UseFormReturn<StaffForm>;
  onSave: () => void;
  onClose: () => void;
  isSavePending: boolean;
};

export function StaffFormModal({
  open,
  editing,
  locations,
  locationsLoading,
  form,
  onSave,
  onClose,
  isSavePending,
}: Props) {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = form;

  const locationOptions: SelectOption[] = locations.map((loc, idx) => ({
    value: String(locationIdOf(loc as LocationOption, idx)),
    label: String(loc.locationName ?? ""),
  }));

  const isSuperAdmin = useAuthStore((s) => s.isSuperAdmin());
  const allowedRoles = assignableRoleOptions(isSuperAdmin);
  const roleOptions: SelectOption[] = [
    ...allowedRoles.map((r) => ({ value: r.value, label: r.label })),
    ...(editing?.roleID && !allowedRoles.some((r) => r.value === String(editing.roleID))
      ? [{ value: String(editing.roleID), label: roleNameOf(editing) }]
      : []),
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Cập nhật nhân viên" : "Tạo nhân viên mới"}
      size="lg"
      footer={
        <div className="flex justify-end gap-2">
          <ActionButton onClick={onClose}>
            <X className="mr-1.5 h-4 w-4" />
            Huỷ
          </ActionButton>
          <ActionButton variant="primary" onClick={onSave} disabled={isSavePending}>
            <Save className="mr-1.5 h-4 w-4" />
            Lưu
          </ActionButton>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Tên đăng nhập"
          required={!editing}
          disabled={Boolean(editing)}
          error={errors.username?.message}
          {...register("username", { required: !editing ? "Bắt buộc" : false })}
        />
        <Input
          label="Email"
          type="email"
          required
          error={errors.email?.message}
          {...register("email", { required: "Bắt buộc" })}
        />
        {!editing ? (
          <Input
            label="Mật khẩu"
            type="password"
            required
            error={errors.password?.message}
            {...register("password", { required: "Bắt buộc" })}
          />
        ) : null}
        <Input
          label="Họ tên"
          required
          error={errors.fullName?.message}
          {...register("fullName", { required: "Bắt buộc" })}
        />
        <Input
          label="Số điện thoại"
          required
          error={errors.phone?.message}
          {...register("phone", { required: "Bắt buộc" })}
        />
        <Select
          label="Chi nhánh"
          options={locationOptions}
          placeholder="Chọn chi nhánh"
          required
          disabled={locationsLoading}
          value={watch("locationID")}
          onChange={(e) => setValue("locationID", e.target.value, { shouldValidate: true })}
          error={errors.locationID?.message}
        />
        <Select
          label="Vai trò"
          options={roleOptions}
          placeholder="Chọn vai trò"
          required
          value={watch("roleID")}
          onChange={(e) => setValue("roleID", e.target.value, { shouldValidate: true })}
          error={errors.roleID?.message}
        />
      </div>
    </Modal>
  );
}
