import { useAuthStore } from "@soldcars/shared/stores/authStore";
import {
  canOverrideOdometer,
  ODOMETER_OVERRIDE_REASONS,
} from "@soldcars/shared/services/api/functions/workshop/vehicleOwnership";
import type {
  OdometerOverrideFields,
  OdometerOverrideReason,
} from "@soldcars/shared/services/api/functions/workshop/workshop.types";

export interface OdometerOverrideValue {
  enabled: boolean;
  reason: OdometerOverrideReason | "";
  note: string;
}

export const EMPTY_ODOMETER_OVERRIDE: OdometerOverrideValue = { enabled: false, reason: "", note: "" };

/** Trường gửi kèm request: chỉ khi Quản lý xưởng bật duyệt và đã chọn lý do. */
export function odometerOverrideBody(v: OdometerOverrideValue): OdometerOverrideFields {
  if (!v.enabled || !v.reason) return {};
  return { odometerOverrideReason: v.reason, odometerOverrideNote: v.note.trim() || null };
}

const fieldClass =
  "w-full rounded-lg border-2 border-slate-400 bg-white px-3 py-2 text-sm dark:border-slate-500 dark:bg-slate-900";

/**
 * QĐ-09 (E-35): ODO thấp hơn số lớn nhất đã ghi của xe bị chặn. Quản lý xưởng/Admin bật mục này,
 * chọn một trong 4 lý do và ghi chú (ví dụ số phiếu thay đồng hồ). Vai trò khác không thấy mục này.
 */
export function OdometerOverrideField({
  value,
  onChange,
  className,
}: {
  value: OdometerOverrideValue;
  onChange: (v: OdometerOverrideValue) => void;
  className?: string;
}) {
  const role = useAuthStore((s) => s.user?.role);
  if (!canOverrideOdometer(role ? [role] : [])) return null;

  return (
    <div className={`space-y-2 rounded-lg border border-dashed border-slate-400 p-3 ${className ?? ""}`}>
      <label className="flex items-center gap-2 text-sm font-medium text-slate-800 dark:text-slate-100">
        <input
          type="checkbox"
          checked={value.enabled}
          onChange={(e) => onChange({ ...value, enabled: e.target.checked })}
        />
        Duyệt số km thấp hơn số đã ghi của xe (Quản lý xưởng)
      </label>
      {value.enabled ? (
        <div className="grid gap-2 sm:grid-cols-2">
          <label className="space-y-1">
            <span className="block text-sm text-slate-700 dark:text-slate-200">Lý do *</span>
            <select
              className={fieldClass}
              value={value.reason}
              onChange={(e) => onChange({ ...value, reason: e.target.value as OdometerOverrideReason | "" })}
            >
              <option value="">Chọn lý do</option>
              {ODOMETER_OVERRIDE_REASONS.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="block text-sm text-slate-700 dark:text-slate-200">Ghi chú * (ví dụ số phiếu thay đồng hồ)</span>
            <input
              className={fieldClass}
              maxLength={500}
              value={value.note}
              onChange={(e) => onChange({ ...value, note: e.target.value })}
            />
          </label>
        </div>
      ) : null}
    </div>
  );
}
