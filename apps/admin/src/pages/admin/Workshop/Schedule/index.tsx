import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { Input, Modal, Select, notify } from "@ntphong04102k4/core-sdk";
import { useSearchParams } from "react-router-dom";

import { useAuthStore } from "@soldcars/shared/stores/authStore";
import { useLocationList } from "@soldcars/shared/query/location/useLocationQueries";
import { useHrTechniciansSearch } from "@soldcars/shared/query/hr/useHrQueries";
import {
  useHolidays,
  useOvertime,
  useScheduleMutations,
  useShifts,
} from "@soldcars/shared/query/schedule/useScheduleQueries";
import type { ShiftViewModel } from "@soldcars/shared/services/api/functions/schedule/schedule.types";

import { PageHeader, getErrorMessage } from "../workshopUi";

/**
 * Lịch kỹ thuật viên theo giờ công (QĐ-14, QĐ-30, QĐ-32).
 * Quản lý xưởng: xếp ca, mượn thợ (đề nghị điều chuyển), duyệt điều chuyển và tăng ca, đánh dấu thợ vắng, ngày nghỉ xưởng.
 * CVDV, kỹ thuật viên, SalesManager trụ sở: chỉ xem (server khoá phạm vi theo ma trận QĐ-02).
 * Admin/SuperAdmin: chỉ tab Ngày nghỉ (ngày nghỉ toàn chuỗi).
 */
type Tab = "shifts" | "transfers" | "overtime" | "holidays";

const DAY_NAMES = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
const pad = (n: number) => String(n).padStart(2, "0");
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const hm = (t: string) => t.slice(0, 5);

function mondayOf(d: Date) {
  const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const offset = (x.getDay() + 6) % 7;
  x.setDate(x.getDate() - offset);
  return x;
}

const STATUS_LABEL: Record<string, string> = {
  Scheduled: "Đã xếp",
  PendingTransfer: "Chờ duyệt điều chuyển",
  Absent: "Vắng",
  Transferred: "Đã điều chuyển",
  Rejected: "Bị từ chối",
  Pending: "Chờ duyệt",
  Approved: "Đã duyệt",
};

function statusClass(status: string) {
  switch (status) {
    case "Scheduled":
    case "Approved":
      return "border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200";
    case "PendingTransfer":
    case "Pending":
      return "border-amber-500 bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-200";
    case "Absent":
    case "Rejected":
      return "border-red-500 bg-red-50 text-red-800 dark:bg-red-950 dark:text-red-200";
    default:
      return "border-slate-400 bg-slate-50 text-slate-700 dark:bg-slate-800 dark:text-slate-200";
  }
}

const btn =
  "inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-600/30 disabled:opacity-50";
const btnPrimary = `${btn} border-blue-600 bg-blue-600 text-white hover:bg-blue-700`;
const btnGhost = `${btn} border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800`;
const btnDanger = `${btn} border-red-400 bg-white text-red-600 hover:bg-red-50 dark:bg-slate-900 dark:text-red-300`;

export default function TechnicianSchedulePage() {
  const role = useAuthStore((s) => s.user?.role);
  const isAdmin = role === "Admin" || role === "SuperAdmin";
  const isManager = role === "WorkshopManager";
  const [params, setParams] = useSearchParams();
  const tab = (params.get("tab") as Tab) || (isAdmin ? "holidays" : "shifts");
  const setTab = (t: Tab) => setParams((p) => { p.set("tab", t); return p; }, { replace: true });

  const [weekStart, setWeekStart] = useState(() => mondayOf(params.get("date") ? new Date(params.get("date")!) : new Date()));
  const days = useMemo(() => Array.from({ length: 7 }, (_, i) => { const d = new Date(weekStart); d.setDate(d.getDate() + i); return d; }), [weekStart]);
  const from = ymd(days[0]);
  const to = ymd(days[6]);

  const { data: locations = [] } = useLocationList();
  const workshops = locations.filter((l) => l.locationType === "Workshop");
  const [locationId, setLocationId] = useState<number | undefined>(undefined);
  const effectiveLocation = locationId ?? workshops[0]?.locationID;

  const shifts = useShifts({ from, to }, !isAdmin);
  const overtime = useOvertime({ from, to }, !isAdmin && tab === "overtime");
  const holidays = useHolidays({ from, to, locationId: effectiveLocation });
  const techs = useHrTechniciansSearch({ page: 1, pageSize: 200 });
  const m = useScheduleMutations();

  const technicians = techs.data?.data ?? [];
  const rowTechs = technicians.filter((t) => t.locationID === effectiveLocation);
  const borrowedIds = new Set((shifts.data ?? []).filter((s) => s.locationID === effectiveLocation && s.homeLocationID !== effectiveLocation).map((s) => s.technicianID));
  const rows = [...rowTechs, ...technicians.filter((t) => borrowedIds.has(t.technicianID) && t.locationID !== effectiveLocation)];
  const locName = (id?: number | null) => locations.find((l) => l.locationID === id)?.locationName ?? (id ? `Chi nhánh #${id}` : "Toàn chuỗi");

  // ── Form xếp ca ──
  const [shiftForm, setShiftForm] = useState<{ technicianID: string; shiftDate: string; startTime: string; endTime: string } | null>(null);
  const [absentFor, setAbsentFor] = useState<ShiftViewModel | null>(null);
  const [absentReason, setAbsentReason] = useState("");
  const [otForm, setOtForm] = useState({ technicianID: "", workDate: ymd(new Date()), minutes: "60", reason: "" });
  const [holidayForm, setHolidayForm] = useState({ holidayDate: ymd(new Date()), name: "", locationID: "" });

  const submitShift = async () => {
    if (!shiftForm) return;
    try {
      const r = await m.createShift.mutateAsync({
        technicianID: Number(shiftForm.technicianID), shiftDate: shiftForm.shiftDate, startTime: shiftForm.startTime, endTime: shiftForm.endTime,
      });
      notify.success(r.message ?? "Đã xếp ca");
      setShiftForm(null);
    } catch (e) {
      notify.error(getErrorMessage(e, "Không xếp được ca"));
    }
  };

  const submitAbsent = async () => {
    if (!absentFor || !absentReason.trim()) return;
    try {
      const r = await m.markAbsent.mutateAsync({ id: absentFor.shiftID, reason: absentReason.trim() });
      notify.success(r.message ?? "Đã đánh dấu vắng");
      setAbsentFor(null);
      setAbsentReason("");
    } catch (e) {
      notify.error(getErrorMessage(e, "Không đánh dấu vắng được"));
    }
  };

  const run = async (p: Promise<{ message?: string | null }>, ok: string) => {
    try { notify.success((await p).message ?? ok); } catch (e) { notify.error(getErrorMessage(e)); }
  };

  const pendingTransfers = (shifts.data ?? []).filter((s) => s.status === "PendingTransfer");
  const tabs: { key: Tab; label: string; show: boolean }[] = [
    { key: "shifts", label: "Ca làm", show: !isAdmin },
    { key: "transfers", label: `Điều chuyển${pendingTransfers.length ? ` (${pendingTransfers.length})` : ""}`, show: !isAdmin },
    { key: "overtime", label: "Tăng ca", show: !isAdmin },
    { key: "holidays", label: "Ngày nghỉ", show: true },
  ];

  return (
    <div className="space-y-4">
      <PageHeader
        title="Lịch kỹ thuật viên"
        description="Ca làm theo giờ công tại từng xưởng. Hai ca ở hai cơ sở phải cách nhau tối thiểu 30 phút; khách trễ quá 15 phút tự chuyển 'không đến'."
      />

      <div className="flex flex-wrap items-end gap-3">
        <div className="inline-flex items-center gap-1">
          <button type="button" className={btnGhost} aria-label="Tuần trước" onClick={() => setWeekStart((d) => { const x = new Date(d); x.setDate(x.getDate() - 7); return x; })}><ChevronLeft className="h-4 w-4" /></button>
          <span className="min-w-[11rem] text-center text-sm font-medium text-slate-800 dark:text-slate-100">{days[0].toLocaleDateString("vi-VN")} – {days[6].toLocaleDateString("vi-VN")}</span>
          <button type="button" className={btnGhost} aria-label="Tuần sau" onClick={() => setWeekStart((d) => { const x = new Date(d); x.setDate(x.getDate() + 7); return x; })}><ChevronRight className="h-4 w-4" /></button>
          <button type="button" className={btnGhost} onClick={() => setWeekStart(mondayOf(new Date()))}>Tuần này</button>
        </div>
        <div className="w-64">
          <Select
            label="Xưởng"
            value={effectiveLocation ? String(effectiveLocation) : ""}
            onChange={(e) => setLocationId(Number(e.target.value) || undefined)}
            options={workshops.map((w) => ({ value: String(w.locationID), label: w.locationName }))}
          />
        </div>
      </div>

      <div role="tablist" aria-label="Lịch kỹ thuật viên" className="inline-flex gap-1 rounded-xl border border-slate-300 bg-white p-1 dark:border-slate-600 dark:bg-slate-900">
        {tabs.filter((t) => t.show).map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} onClick={() => setTab(t.key)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${tab === t.key ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900" : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Ca làm ── */}
      {tab === "shifts" && (
        <div className="overflow-x-auto rounded-xl border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900">
          <table className="w-full min-w-[56rem] text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left dark:border-slate-700 dark:bg-slate-800">
                <th className="px-3 py-2 font-semibold text-slate-700 dark:text-slate-200">Kỹ thuật viên</th>
                {days.map((d, i) => {
                  const hol = (holidays.data ?? []).find((h) => h.holidayDate === ymd(d));
                  return (
                    <th key={i} className="px-2 py-2 font-semibold text-slate-700 dark:text-slate-200">
                      {DAY_NAMES[i]} {pad(d.getDate())}/{pad(d.getMonth() + 1)}
                      {hol && <span className="block text-xs font-normal text-red-600 dark:text-red-300">Nghỉ: {hol.name}</span>}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {rows.length === 0 && (
                <tr><td colSpan={8} className="px-3 py-6 text-center text-slate-500">Chưa có kỹ thuật viên ở xưởng này.</td></tr>
              )}
              {rows.map((t) => (
                <tr key={t.technicianID} className="border-b border-slate-100 align-top dark:border-slate-800">
                  <td className="px-3 py-2 font-medium text-slate-900 dark:text-slate-100">
                    {t.staffFullName ?? `KTV #${t.technicianID}`}
                    {t.locationID !== effectiveLocation && <span className="block text-xs font-normal text-amber-700 dark:text-amber-300">Mượn từ {locName(t.locationID)}</span>}
                  </td>
                  {days.map((d, i) => {
                    const cell = (shifts.data ?? []).filter((s) => s.technicianID === t.technicianID && s.shiftDate === ymd(d));
                    return (
                      <td key={i} className="px-2 py-2">
                        <div className="space-y-1">
                          {cell.map((s) => (
                            <div key={s.shiftID} className={`rounded-md border px-2 py-1 text-xs ${statusClass(s.status)}`}>
                              <div className="font-semibold">{hm(s.startTime)}–{hm(s.endTime)}</div>
                              <div>{STATUS_LABEL[s.status] ?? s.status}{s.locationID !== effectiveLocation ? ` · ${locName(s.locationID)}` : ""}</div>
                              {s.absentReason && <div className="italic">{s.absentReason}</div>}
                              {isManager && s.status === "Scheduled" && s.locationID === effectiveLocation && (
                                <button type="button" className="mt-1 text-xs font-medium text-red-700 underline dark:text-red-300" onClick={() => setAbsentFor(s)}>Báo vắng</button>
                              )}
                            </div>
                          ))}
                          {isManager && (
                            <button type="button" aria-label={`Xếp ca ${t.staffFullName ?? ""} ngày ${ymd(d)}`}
                              className="inline-flex items-center gap-0.5 rounded px-1 text-xs text-blue-600 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-slate-800"
                              onClick={() => setShiftForm({ technicianID: String(t.technicianID), shiftDate: ymd(d), startTime: "08:00", endTime: "17:00" })}>
                              <Plus className="h-3 w-3" /> Ca
                            </button>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
          {isManager && (
            <div className="border-t border-slate-200 px-3 py-2 dark:border-slate-700">
              <button type="button" className={btnGhost} onClick={() => setShiftForm({ technicianID: "", shiftDate: from, startTime: "08:00", endTime: "17:00" })}>
                <Plus className="h-4 w-4" /> Mượn thợ xưởng khác
              </button>
            </div>
          )}
        </div>
      )}

      {/* ── Điều chuyển ── */}
      {tab === "transfers" && (
        <div className="rounded-xl border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900">
          {pendingTransfers.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-slate-500">Không có đề nghị điều chuyển trong tuần này.</p>
          ) : pendingTransfers.map((s) => (
            <div key={s.shiftID} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 text-sm dark:border-slate-700">
              <div>
                <p className="font-medium text-slate-900 dark:text-slate-100">{s.technicianName} · {s.shiftDate} {hm(s.startTime)}–{hm(s.endTime)}</p>
                <p className="text-slate-600 dark:text-slate-300">Từ {locName(s.homeLocationID)} sang {locName(s.locationID)}</p>
              </div>
              {isManager && (
                <div className="flex gap-2">
                  <button type="button" className={btnPrimary} onClick={() => run(m.decideTransfer.mutateAsync({ id: s.shiftID, approve: true }), "Đã duyệt")}>Duyệt</button>
                  <button type="button" className={btnDanger} onClick={() => run(m.decideTransfer.mutateAsync({ id: s.shiftID, approve: false }), "Đã từ chối")}>Từ chối</button>
                </div>
              )}
            </div>
          ))}
          <p className="px-4 py-2 text-xs text-slate-500">Chỉ Quản lý xưởng của chi nhánh cho mượn duyệt được; không duyệt được khi thợ còn lịch đã xác nhận trùng giờ ở xưởng nhà.</p>
        </div>
      )}

      {/* ── Tăng ca ── */}
      {tab === "overtime" && (
        <div className="space-y-3">
          <div className="grid gap-3 rounded-xl border border-slate-300 bg-white p-4 dark:border-slate-600 dark:bg-slate-900 sm:grid-cols-5">
            <Select label="Kỹ thuật viên" placeholder="Chọn" value={otForm.technicianID} onChange={(e) => setOtForm((f) => ({ ...f, technicianID: e.target.value }))}
              options={rows.map((t) => ({ value: String(t.technicianID), label: t.staffFullName ?? `KTV #${t.technicianID}` }))} />
            <Input label="Ngày" type="date" value={otForm.workDate} onChange={(e) => setOtForm((f) => ({ ...f, workDate: e.target.value }))} />
            <Input label="Số phút" type="number" min={1} max={480} value={otForm.minutes} onChange={(e) => setOtForm((f) => ({ ...f, minutes: e.target.value }))} />
            <Input label="Lý do" value={otForm.reason} onChange={(e) => setOtForm((f) => ({ ...f, reason: e.target.value }))} />
            <div className="flex items-end">
              <button type="button" className={btnPrimary} disabled={!otForm.technicianID}
                onClick={() => run(m.requestOvertime.mutateAsync({ technicianID: Number(otForm.technicianID), workDate: otForm.workDate, minutes: Number(otForm.minutes), reason: otForm.reason || null }), "Đã gửi đề nghị")}>
                Đề nghị tăng ca
              </button>
            </div>
          </div>
          <div className="rounded-xl border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900">
            {(overtime.data ?? []).length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-slate-500">Không có đề nghị tăng ca trong tuần này.</p>
            ) : overtime.data!.map((o) => (
              <div key={o.overtimeID} className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3 text-sm dark:border-slate-700">
                <div>
                  <p className="font-medium text-slate-900 dark:text-slate-100">{o.technicianName} · {o.workDate} · {o.minutes} phút</p>
                  <p className="text-slate-600 dark:text-slate-300">{o.reason || "Không ghi lý do"}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-md border px-2 py-0.5 text-xs ${statusClass(o.status)}`}>{STATUS_LABEL[o.status] ?? o.status}</span>
                  {isManager && o.status === "Pending" && (
                    <>
                      <button type="button" className={btnPrimary} onClick={() => run(m.decideOvertime.mutateAsync({ id: o.overtimeID, approve: true }), "Đã duyệt")}>Duyệt</button>
                      <button type="button" className={btnDanger} onClick={() => run(m.decideOvertime.mutateAsync({ id: o.overtimeID, approve: false }), "Đã từ chối")}>Từ chối</button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500">Giờ tăng ca chỉ ghi nhận và duyệt, không cộng vào bảng lương (QĐ-14).</p>
        </div>
      )}

      {/* ── Ngày nghỉ ── */}
      {tab === "holidays" && (
        <div className="space-y-3">
          {(isAdmin || isManager) && (
            <div className="grid gap-3 rounded-xl border border-slate-300 bg-white p-4 dark:border-slate-600 dark:bg-slate-900 sm:grid-cols-4">
              <Input label="Ngày" type="date" value={holidayForm.holidayDate} onChange={(e) => setHolidayForm((f) => ({ ...f, holidayDate: e.target.value }))} />
              <Input label="Tên ngày nghỉ" value={holidayForm.name} onChange={(e) => setHolidayForm((f) => ({ ...f, name: e.target.value }))} />
              {isAdmin ? (
                <Select label="Áp dụng" value={holidayForm.locationID} onChange={(e) => setHolidayForm((f) => ({ ...f, locationID: e.target.value }))}
                  options={[{ value: "", label: "Toàn chuỗi" }, ...workshops.map((w) => ({ value: String(w.locationID), label: w.locationName }))]} />
              ) : (
                <p className="self-end pb-2 text-sm text-slate-600 dark:text-slate-300">Áp dụng cho xưởng của bạn</p>
              )}
              <div className="flex items-end">
                <button type="button" className={btnPrimary} disabled={!holidayForm.name.trim()}
                  onClick={() => run(m.addHoliday.mutateAsync({ holidayDate: holidayForm.holidayDate, name: holidayForm.name.trim(), locationID: holidayForm.locationID ? Number(holidayForm.locationID) : null }), "Đã thêm ngày nghỉ")}>
                  Thêm ngày nghỉ
                </button>
              </div>
            </div>
          )}
          <div className="rounded-xl border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900">
            {(holidays.data ?? []).length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-slate-500">Không có ngày nghỉ trong tuần này.</p>
            ) : holidays.data!.map((h) => (
              <div key={h.holidayID} className="flex items-center justify-between border-b border-slate-200 px-4 py-3 text-sm dark:border-slate-700">
                <span className="text-slate-900 dark:text-slate-100">{h.holidayDate} · {h.name} · <span className="text-slate-600 dark:text-slate-300">{locName(h.locationID)}</span></span>
                {(isAdmin || (isManager && h.locationID != null)) && (
                  <button type="button" className={btnDanger} onClick={() => run(m.deleteHoliday.mutateAsync(h.holidayID), "Đã xoá")}>Xoá</button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Modal xếp ca ── */}
      <Modal open={!!shiftForm} onClose={() => setShiftForm(null)} title="Xếp ca"
        footer={<div className="flex justify-end gap-2"><button type="button" className={btnGhost} onClick={() => setShiftForm(null)}>Huỷ</button><button type="button" className={btnPrimary} disabled={!shiftForm?.technicianID || m.createShift.isPending} onClick={submitShift}>Lưu</button></div>}>
        {shiftForm && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Select label="Kỹ thuật viên" placeholder="Chọn" value={shiftForm.technicianID} onChange={(e) => setShiftForm((f) => f && ({ ...f, technicianID: e.target.value }))}
              options={technicians.map((t) => ({ value: String(t.technicianID), label: `${t.staffFullName ?? `KTV #${t.technicianID}`} · ${locName(t.locationID)}` }))} />
            <Input label="Ngày" type="date" value={shiftForm.shiftDate} onChange={(e) => setShiftForm((f) => f && ({ ...f, shiftDate: e.target.value }))} />
            <Input label="Bắt đầu" type="time" value={shiftForm.startTime} onChange={(e) => setShiftForm((f) => f && ({ ...f, startTime: e.target.value }))} />
            <Input label="Kết thúc" type="time" value={shiftForm.endTime} onChange={(e) => setShiftForm((f) => f && ({ ...f, endTime: e.target.value }))} />
            <p className="text-xs text-slate-500 sm:col-span-2">Thợ của xưởng khác: ca được tạo ở xưởng của bạn và chờ Quản lý xưởng cho mượn duyệt.</p>
          </div>
        )}
      </Modal>

      {/* ── Modal báo vắng ── */}
      <Modal open={!!absentFor} onClose={() => setAbsentFor(null)} title="Báo kỹ thuật viên vắng"
        footer={<div className="flex justify-end gap-2"><button type="button" className={btnGhost} onClick={() => setAbsentFor(null)}>Huỷ</button><button type="button" className={btnDanger} disabled={!absentReason.trim() || m.markAbsent.isPending} onClick={submitAbsent}>Xác nhận vắng</button></div>}>
        {absentFor && (
          <div className="space-y-3 text-sm">
            <p className="text-slate-700 dark:text-slate-200">{absentFor.technicianName} · {absentFor.shiftDate} {hm(absentFor.startTime)}–{hm(absentFor.endTime)}. Các lịch hẹn đã xếp của thợ trong ca sẽ chuyển sang <strong>cần phân lại</strong>.</p>
            <Input label="Lý do" value={absentReason} onChange={(e) => setAbsentReason(e.target.value)} />
          </div>
        )}
      </Modal>
    </div>
  );
}
