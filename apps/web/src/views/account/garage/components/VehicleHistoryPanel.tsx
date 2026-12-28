"use client";

import { LoadingSpinner } from "@ntphong04102k4/core-sdk";
import { useVehicleHistory } from "@soldcars/shared/query/workshop/useWorkshopQueries";
import { ODOMETER_SOURCE_LABELS } from "@soldcars/shared/services/api/functions/workshop/vehicleOwnership";

const muted = { margin: 0, fontSize: "0.82rem", color: "#64748b" } as const;
const date = (iso?: string | null) => (iso ? new Date(iso).toLocaleDateString("vi-VN") : "nay");

/**
 * QĐ-09: lịch sử xe theo VIN. Chủ trước hiện ẩn danh (chỉ ngày, số km, hạng mục, phụ tùng; không tên, không giá).
 * Lần duyệt số km thấp hơn (ví dụ thay đồng hồ) hiện kèm lý do để người mua xe cũ biết.
 */
export function VehicleHistoryPanel({ vehicleId }: { vehicleId: number }) {
  const { data, isLoading, isError } = useVehicleHistory(vehicleId);
  if (isLoading) return <LoadingSpinner size="sm" />;
  if (isError || !data) return <p style={muted}>Không tải được lịch sử xe.</p>;

  const overrides = data.odometer.filter((o) => o.overrideReasonLabel);
  const maxKm = data.odometer.reduce((m, o) => Math.max(m, o.mileage), 0);

  return (
    <div style={{ marginTop: "0.75rem", borderTop: "1px solid #e2e8f0", paddingTop: "0.75rem" }}>
      <p style={{ margin: "0 0 0.35rem", fontWeight: 600 }}>Các đời chủ</p>
      <ul style={{ margin: 0, paddingLeft: "1.1rem", fontSize: "0.85rem" }}>
        {data.ownerships.map((o) => (
          <li key={o.sequence}>
            {o.isViewer ? "Bạn" : `Chủ trước #${o.sequence}`} · {date(o.ownedFrom)} – {date(o.ownedUntil)} · {o.sourceLabel}
          </li>
        ))}
      </ul>

      {overrides.length > 0 && (
        <div style={{ marginTop: "0.6rem", fontSize: "0.85rem" }}>
          <p style={{ margin: "0 0 0.25rem", fontWeight: 600 }}>Số km được ghi nhận thấp hơn trước</p>
          {overrides.map((o, i) => (
            <p key={i} style={muted}>
              {date(o.recordedAt)}: {o.mileage.toLocaleString("vi-VN")} km — {o.overrideReasonLabel} (xưởng đã duyệt)
            </p>
          ))}
        </div>
      )}

      <p style={{ margin: "0.6rem 0 0.25rem", fontWeight: 600 }}>
        Sửa chữa, bảo dưỡng {maxKm > 0 ? `· số km cao nhất đã ghi ${maxKm.toLocaleString("vi-VN")} km` : ""}
      </p>
      {data.services.length === 0 ? (
        <p style={muted}>Chưa có lần sửa nào hoàn tất.</p>
      ) : (
        <ul style={{ margin: 0, paddingLeft: "1.1rem", fontSize: "0.85rem" }}>
          {data.services.map((s, i) => (
            <li key={i} style={{ marginBottom: "0.3rem" }}>
              {date(s.serviceDate)} · {s.mileage.toLocaleString("vi-VN")} km
              {s.isPreviousOwner ? " · chủ trước" : s.workOrderNumber ? ` · phiếu ${s.workOrderNumber}` : ""}
              {s.servicesSummary ? ` — ${s.servicesSummary}` : ""}
              {s.parts.length > 0 ? <span style={{ display: "block", color: "#64748b" }}>Phụ tùng: {s.parts.join(", ")}</span> : null}
              {s.totalCost != null ? <span style={{ display: "block", color: "#64748b" }}>Chi phí: {s.totalCost.toLocaleString("vi-VN")} đ</span> : null}
            </li>
          ))}
        </ul>
      )}
      <p style={{ ...muted, marginTop: "0.5rem" }}>
        Nhật ký số km: {data.odometer.slice(0, 5).map((o) => `${o.mileage.toLocaleString("vi-VN")} km (${ODOMETER_SOURCE_LABELS[o.source] ?? o.source})`).join(" · ") || "chưa có"}
      </p>
    </div>
  );
}
