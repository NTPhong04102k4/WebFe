import { useVehicleHistory } from "@soldcars/shared/query/workshop/useWorkshopQueries";
import { ODOMETER_SOURCE_LABELS } from "@soldcars/shared/services/api/functions/workshop/vehicleOwnership";

import { Badge, formatDate, formatMoney } from "../workshopUi";

/** QĐ-09: lịch sử xe theo VIN qua mọi chủ (góc nhìn nhân viên: thấy đủ tên chủ, mã phiếu, giá, ghi chú duyệt ODO). */
export function VehicleVinHistory({ vehicleId }: { vehicleId: number }) {
  const { data, isLoading } = useVehicleHistory(vehicleId);
  if (isLoading) return <p className="text-sm">Đang tải lịch sử theo VIN...</p>;
  if (!data) return null;

  return (
    <div className="space-y-4">
      <section>
        <h3 className="mb-2 text-sm font-semibold">Các lần sở hữu · VIN {data.vin}</h3>
        <ol className="space-y-1 text-sm">
          {data.ownerships.map((o) => (
            <li key={o.sequence} className="flex flex-wrap items-center gap-2">
              <span className="font-medium">#{o.sequence}</span>
              <span>{o.ownerFullName ?? "(không có tên)"}</span>
              <span className="text-slate-500">
                {formatDate(o.ownedFrom)} – {o.ownedUntil ? formatDate(o.ownedUntil) : "nay"}
              </span>
              <Badge tone={o.ownedUntil ? "slate" : "green"}>{o.sourceLabel}</Badge>
              {o.isViewer ? <Badge tone="blue">Đang xem</Badge> : null}
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold">Số km (ODO) đã ghi</h3>
        {data.odometer.length === 0 ? <p className="text-sm text-slate-500">Chưa có số km nào.</p> : (
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-slate-500">
              <tr><th className="py-1">Thời điểm</th><th>Km</th><th>Nguồn</th><th>Duyệt thấp hơn</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {data.odometer.map((r, i) => (
                <tr key={`${r.recordedAt}-${i}`}>
                  <td className="py-1">{formatDate(r.recordedAt)}</td>
                  <td>{r.mileage.toLocaleString("vi-VN")}</td>
                  <td>{ODOMETER_SOURCE_LABELS[r.source] ?? r.source}</td>
                  <td>{r.overrideReasonLabel ? `${r.overrideReasonLabel}${r.overrideNote ? ` – ${r.overrideNote}` : ""}` : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section>
        <h3 className="mb-2 text-sm font-semibold">Sửa chữa, bảo dưỡng theo VIN</h3>
        {data.services.length === 0 ? <p className="text-sm text-slate-500">Chưa có lần sửa nào hoàn tất.</p> : (
          <table className="w-full text-sm">
            <thead className="text-left text-xs uppercase text-slate-500">
              <tr><th className="py-1">Ngày</th><th>Chủ</th><th>Phiếu</th><th>Km</th><th>Hạng mục</th><th>Phụ tùng</th><th>Chi phí</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
              {data.services.map((s, i) => (
                <tr key={`${s.workOrderNumber ?? i}`}>
                  <td className="py-1">{formatDate(s.serviceDate)}</td>
                  <td>#{s.ownershipSequence}</td>
                  <td>{s.workOrderNumber ?? "-"}</td>
                  <td>{s.mileage.toLocaleString("vi-VN")}</td>
                  <td>{s.servicesSummary ?? "-"}</td>
                  <td>{s.parts.length ? s.parts.join(", ") : "-"}</td>
                  <td>{s.totalCost != null ? formatMoney(s.totalCost) : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}
