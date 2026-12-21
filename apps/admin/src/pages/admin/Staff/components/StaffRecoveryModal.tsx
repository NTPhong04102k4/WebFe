import type { UseFormReturn } from "react-hook-form";
import { KeyRound, X } from "lucide-react";

import { Input, Modal } from "@ntphong04102k4/core-sdk";
import { ActionButton } from "../../Workshop/workshopUi";
import type { RecoveryForm } from "../staffHelpers";

type Props = {
  open: boolean;
  form: UseFormReturn<RecoveryForm>;
  onSave: () => void;
  onClose: () => void;
  isPending: boolean;
};

export function StaffRecoveryModal({ open, form, onSave, onClose, isPending }: Props) {
  const { register, formState: { errors } } = form;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Khôi phục mật khẩu SuperAdmin"
      footer={
        <div className="flex justify-end gap-2">
          <ActionButton onClick={onClose}>
            <X className="mr-1.5 h-4 w-4" />
            Huỷ
          </ActionButton>
          <ActionButton variant="primary" onClick={onSave} disabled={isPending}>
            <KeyRound className="mr-1.5 h-4 w-4" />
            Đặt lại mật khẩu
          </ActionButton>
        </div>
      }
    >
      <div className="space-y-4">
        <Input
          label="Mã khôi phục"
          type="password"
          required
          error={errors.recoveryCode?.message}
          {...register("recoveryCode", { required: "Bắt buộc" })}
        />
        <Input
          label="Mật khẩu mới"
          type="password"
          required
          error={errors.newPassword?.message}
          {...register("newPassword", { required: "Bắt buộc" })}
        />
        <Input
          label="Xác nhận mật khẩu"
          type="password"
          required
          error={errors.confirmPassword?.message}
          {...register("confirmPassword", { required: "Bắt buộc" })}
        />
      </div>
    </Modal>
  );
}
