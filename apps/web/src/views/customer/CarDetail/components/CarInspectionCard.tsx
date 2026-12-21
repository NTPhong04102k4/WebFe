import { AlertTriangle, CheckCircle2, FileDown, ShieldCheck, XCircle } from "lucide-react";
import { ENV } from "@soldcars/shared/config/environment";
import { API } from "@soldcars/shared/services/api/endpoints";
import type { CarInspectionSummary } from "@soldcars/shared/services/api/functions/Cars/inspection.api";

export function getInspectionBadgeMeta(inspection: Pick<CarInspectionSummary, "isDemo" | "isValid" | "result">) {
  if (inspection.isDemo) {
    return {
      kind: "demo" as const,
      label: "Phiếu minh hoạ",
      className: "border-amber-300 bg-amber-50 text-amber-800",
    };
  }
  if (inspection.isValid) {
    return {
      kind: "certified" as const,
      label: "Đạt kiểm định (Certified)",
      className: "border-emerald-300 bg-emerald-50 text-emerald-800",
    };
  }
  return {
    kind: "unverified" as const,
    label: inspection.result === "Failed" ? "Không đạt kiểm định" : "Hết hạn / Chưa chứng nhận",
    className: "border-slate-300 bg-slate-100 text-slate-700",
  };
}

export function formatInspectionDate(value?: string | null): string {
  if (!value) return "—";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (match && value.length <= 10) return `${match[3]}/${match[2]}/${match[1]}`;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? "—" : d.toLocaleDateString("vi-VN");
}

export function CarInspectionCard({
  carId,
  inspection,
  isLoading,
}: {
  carId: number;
  inspection: CarInspectionSummary | null | undefined;
  isLoading: boolean;
}) {
  if (isLoading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="h-5 w-48 animate-pulse rounded bg-slate-200" />
        <div className="mt-4 h-20 animate-pulse rounded-xl bg-slate-100" />
      </div>
    );
  }

  if (!inspection) return null;

  const badge = getInspectionBadgeMeta(inspection);
  const apiBase = (ENV.API_URL ?? "").replace(/\/+$/, "");
  const pdfUrl = `${apiBase}${API.car.inspectionPdf(carId)}`;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-semibold text-slate-900">
              Phiếu kiểm định kỹ thuật
            </h2>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-xs font-semibold ${badge.className}`}
            >
              {badge.kind === "demo" ? (
                <AlertTriangle className="h-3.5 w-3.5" />
              ) : badge.kind === "certified" ? (
                <ShieldCheck className="h-3.5 w-3.5" />
              ) : inspection.result === "Failed" ? (
                <XCircle className="h-3.5 w-3.5" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              {badge.label}
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">
            Mã phiếu: <strong className="font-mono text-slate-700">{inspection.inspectionCode}</strong>
          </p>
        </div>

        <a
          href={pdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 bg-blue-50 px-3 py-1.5 text-sm font-medium text-blue-700 hover:bg-blue-100"
        >
          <FileDown className="h-4 w-4" />
          Tải phiếu PDF
        </a>
      </div>

      {inspection.isDemo && (
        <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
          <span>
            <strong>Phiếu minh hoạ:</strong> Đây là dữ liệu mẫu minh hoạ cấu trúc báo cáo kiểm định, không phải chứng nhận kiểm định thực tế của xe.
          </span>
        </div>
      )}

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl bg-slate-50 p-3">
          <div className="text-xs text-slate-500">Hạng mục đạt</div>
          <div className="mt-0.5 text-base font-bold text-slate-900">
            {inspection.passedItems} / {inspection.totalItems}
          </div>
        </div>
        <div className="rounded-xl bg-slate-50 p-3">
          <div className="text-xs text-slate-500">Odo lúc kiểm định</div>
          <div className="mt-0.5 text-base font-bold text-slate-900">
            {inspection.odometerKm.toLocaleString("vi-VN")} km
          </div>
        </div>
        <div className="rounded-xl bg-slate-50 p-3">
          <div className="text-xs text-slate-500">Ngày kiểm định</div>
          <div className="mt-0.5 text-sm font-semibold text-slate-900">
            {formatInspectionDate(inspection.inspectedAt)}
          </div>
        </div>
        <div className="rounded-xl bg-slate-50 p-3">
          <div className="text-xs text-slate-500">Hiệu lực đến</div>
          <div className="mt-0.5 text-sm font-semibold text-slate-900">
            {formatInspectionDate(inspection.validUntil)}
          </div>
        </div>
      </div>

      {inspection.inspectorName && (
        <p className="mt-3 text-xs text-slate-500">
          Kiểm định viên: <span className="font-medium text-slate-700">{inspection.inspectorName}</span>
        </p>
      )}
    </div>
  );
}
