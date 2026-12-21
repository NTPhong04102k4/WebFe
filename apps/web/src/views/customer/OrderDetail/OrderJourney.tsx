"use client";

import { useState } from "react";
import { CalendarClock, CheckCircle2, Circle, Clock } from "lucide-react";

import { formatCurrency } from "@soldcars/shared/common/utils/formatCurrency";
import type { OrderViewModel } from "@soldcars/shared/services/api/functions/orders/order.api";
import { useInstallmentSchedule, useScheduleViewing } from "@soldcars/shared/query/order/useOrderQueries";
import { toFriendlyErrorMessage } from "@/lib/errorMessage";

const STEPS = [
  { key: "Pending", label: "Chờ duyệt" },
  { key: "Approved", label: "Đã duyệt" },
  { key: "Viewed", label: "Đã xem xe" },
  { key: "Deposited", label: "Đã đặt cọc" },
  { key: "Confirmed", label: "Thanh toán đủ" },
] as const;
const AFTER_CONFIRMED = new Set(["Processing", "Delivered", "Completed"]);

/** Khung xem xe theo quy định: trong 7 ngày kể từ ngày duyệt, mỗi buổi 90 phút. */
const VIEWING_WINDOW_DAYS = 7;
const DEPOSIT_WINDOW_DAYS = 7;

const pad = (n: number) => String(n).padStart(2, "0");
const toDateInput = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const fmtDateTime = (v?: string | null) =>
  v ? new Date(v).toLocaleString("vi-VN", { dateStyle: "medium", timeStyle: "short" }) : "";
const fmtDate = (v?: string | null) => (v ? new Date(v).toLocaleDateString("vi-VN") : "");
const addDays = (v: string, days: number) => {
  const d = new Date(v);
  d.setDate(d.getDate() + days);
  return d.toISOString();
};

function stepIndex(status: string) {
  if (AFTER_CONFIRMED.has(status)) return STEPS.length - 1;
  return STEPS.findIndex((s) => s.key === status);
}

/** Chỉ đơn có xe mới đi theo vòng đời duyệt → xem xe → cọc. */
export function isCarOrder(order: Pick<OrderViewModel, "orderType" | "cars">) {
  return order.orderType !== "Accessory" && (order.cars?.length ?? 0) > 0;
}

export function OrderJourney({ order }: { order: OrderViewModel }) {
  const status = order.orderStatus;
  const current = stepIndex(status);

  if (status === "Cancelled") return null;

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <h2 className="mb-4 text-sm font-semibold text-slate-700">Tiến trình mua xe</h2>
      <ol className="mb-4 grid grid-cols-5 gap-1" aria-label="Các bước mua xe">
        {STEPS.map((step, i) => (
          <li key={step.key} className="flex flex-col items-center gap-1 text-center">
            {i <= current ? (
              <CheckCircle2 className="h-5 w-5 text-green-600" aria-hidden />
            ) : (
              <Circle className="h-5 w-5 text-slate-300" aria-hidden />
            )}
            <span className={`text-xs ${i === current ? "font-semibold text-slate-900" : "text-slate-500"}`}>
              {step.label}
            </span>
          </li>
        ))}
      </ol>

      {status === "Pending" && (
        <p className="flex items-start gap-2 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
          <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" aria-hidden />
          <span>
            Nhân viên SoldCars sẽ gọi điện xác nhận đơn trong vòng 2 ngày. Xe đã được giữ cho bạn trong thời gian này.
          </span>
        </p>
      )}

      {status === "Approved" && <ViewingScheduler order={order} />}

      {status === "Viewed" && (
        <div className="space-y-1 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
          <p>
            Bạn đã xem xe{order.viewedAt ? ` lúc ${fmtDateTime(order.viewedAt)}` : ""}. Vui lòng đặt cọc tối thiểu{" "}
            <b>{order.depositRequired != null ? formatCurrency(order.depositRequired) : "10% giá xe (≥ 50 triệu)"}</b>
            {order.viewedAt ? ` trước ngày ${fmtDate(addDays(order.viewedAt, DEPOSIT_WINDOW_DAYS))}` : ""}.
          </p>
          <p className="text-xs">Thông tin chuyển khoản nằm ở khung Thanh toán.</p>
        </div>
      )}

      {status === "Deposited" && order.holdExpiresAt && (
        <p className="rounded-lg bg-teal-50 p-3 text-sm text-teal-900">
          Đã nhận cọc. Xe được giữ cho bạn đến <b>{fmtDateTime(order.holdExpiresAt)}</b>
          {order.holdExtensions ? ` (đã gia hạn ${order.holdExtensions} lần)` : ""}. Vui lòng thanh toán phần còn lại trước thời hạn này.
        </p>
      )}
    </div>
  );
}

function ViewingScheduler({ order }: { order: OrderViewModel }) {
  const schedule = useScheduleViewing(order.orderNumber);
  const approvedAt = order.approvedAt ? new Date(order.approvedAt) : new Date();
  const lastDay = new Date(approvedAt);
  lastDay.setDate(lastDay.getDate() + VIEWING_WINDOW_DAYS);
  const today = new Date();

  const [date, setDate] = useState(toDateInput(today > approvedAt ? today : approvedAt));
  const [time, setTime] = useState("09:00");
  const [editing, setEditing] = useState(!order.viewingAt);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const submit = () => {
    setError(null);
    setDone(false);
    if (!date || !time) {
      setError("Vui lòng chọn ngày và giờ.");
      return;
    }
    schedule.mutate(`${date}T${time}:00`, {
      onSuccess: (res) => {
        if (res && res.success === false) {
          setError(res.message ?? "Không đặt được lịch.");
          return;
        }
        setDone(true);
        setEditing(false);
      },
      onError: (e) => setError(toFriendlyErrorMessage(e, "Không đặt được lịch, vui lòng chọn giờ khác.")),
    });
  };

  if (!editing && order.viewingAt) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-lg bg-sky-50 p-3 text-sm text-sky-900">
        <CalendarClock className="h-4 w-4 shrink-0" aria-hidden />
        <span className="flex-1">
          {done ? "Đã đặt lịch xem xe: " : "Lịch xem xe: "}
          <b>{fmtDateTime(order.viewingAt)}</b> (90 phút).
        </span>
        <button type="button" onClick={() => setEditing(true)} className="rounded-lg border border-sky-300 px-3 py-1.5 text-xs font-medium hover:bg-sky-100">
          Đổi lịch
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-lg border border-sky-200 bg-sky-50 p-4">
      <p className="text-sm text-sky-900">
        Đơn đã được duyệt. Chọn thời gian đến showroom xem hoặc lái thử xe, trước ngày <b>{lastDay.toLocaleDateString("vi-VN")}</b>.
        Mỗi buổi kéo dài 90 phút, trong giờ mở cửa của showroom (cách giờ mở/đóng cửa ít nhất 1 tiếng).
      </p>
      <div className="flex flex-wrap items-end gap-3">
        <label className="text-sm text-slate-700">
          <span className="mb-1 block font-medium">Ngày</span>
          <input
            type="date"
            value={date}
            min={toDateInput(today > approvedAt ? today : approvedAt)}
            max={toDateInput(lastDay)}
            onChange={(e) => setDate(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
        </label>
        <label className="text-sm text-slate-700">
          <span className="mb-1 block font-medium">Giờ bắt đầu</span>
          <input
            type="time"
            step={900}
            value={time}
            onChange={(e) => setTime(e.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          />
        </label>
        <button
          type="button"
          onClick={submit}
          disabled={schedule.isPending}
          className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 disabled:opacity-50"
        >
          {schedule.isPending ? "Đang đặt..." : "Đặt lịch xem xe"}
        </button>
        {order.viewingAt && (
          <button type="button" onClick={() => setEditing(false)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700">
            Huỷ đổi lịch
          </button>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

const PERIOD_LABEL: Record<string, string> = { Paid: "Đã trả", Overdue: "Quá hạn", Pending: "Chưa tới hạn" };
const PERIOD_CLASS: Record<string, string> = {
  Paid: "bg-green-100 text-green-700",
  Overdue: "bg-red-100 text-red-700",
  Pending: "bg-slate-100 text-slate-600",
};

/** Lịch trả góp của khách (sau khi đã trả đủ khoản trả trước). */
export function CustomerInstallmentSchedule({ orderNumber }: { orderNumber: string }) {
  const { data, isLoading, isError } = useInstallmentSchedule(orderNumber);

  if (isLoading) return <p className="text-sm text-slate-500">Đang tải lịch trả góp...</p>;
  if (isError || !data)
    return <p className="text-xs text-slate-600">Lịch trả góp được tạo sau khi bạn thanh toán đủ khoản trả trước.</p>;

  return (
    <div className="mt-3 space-y-2">
      <div className="grid grid-cols-3 gap-2 text-xs">
        <div>
          <p className="text-slate-500">Đã trả</p>
          <p className="font-semibold text-slate-900">{formatCurrency(data.totalPaid)}</p>
        </div>
        <div>
          <p className="text-slate-500">Còn lại</p>
          <p className="font-semibold text-red-600">{formatCurrency(data.remaining)}</p>
        </div>
        <div>
          <p className="text-slate-500">Kỳ tiếp theo</p>
          <p className="font-semibold text-slate-900">{data.nextDueDate ? fmtDate(data.nextDueDate) : "—"}</p>
        </div>
      </div>
      <div className="max-h-64 overflow-y-auto rounded-lg border border-blue-100 bg-white">
        <table className="w-full text-xs">
          <thead className="sticky top-0 bg-slate-50 text-slate-500">
            <tr>
              <th className="px-2 py-1.5 text-left">Kỳ</th>
              <th className="px-2 py-1.5 text-left">Hạn trả</th>
              <th className="px-2 py-1.5 text-right">Số tiền</th>
              <th className="px-2 py-1.5 text-left">Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {data.periods.map((p) => (
              <tr key={p.periodNumber} className="border-t border-slate-100">
                <td className="px-2 py-1.5">{p.periodNumber}</td>
                <td className="px-2 py-1.5">{fmtDate(p.dueDate)}</td>
                <td className="px-2 py-1.5 text-right">{formatCurrency(p.totalAmount)}</td>
                <td className="px-2 py-1.5">
                  <span className={`rounded-full px-1.5 py-0.5 ${PERIOD_CLASS[p.status] ?? PERIOD_CLASS.Pending}`}>
                    {PERIOD_LABEL[p.status] ?? p.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
