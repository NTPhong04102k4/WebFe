import { useState } from "react";
import { CalendarClock, CheckCircle2, Circle, Eye, ShieldCheck, ThumbsDown, Timer } from "lucide-react";
import type { OrderViewModel } from "@soldcars/shared/services/api/functions/orders/order.api";
import type { OrderLifecycleAction } from "@soldcars/shared/query/order/useOrderQueries";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import { LifecycleActionModal } from "./modals/LifecycleActionModal";

const fmtMoney = (v: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(v);
const fmtDateTime = (v?: string | null) =>
  v ? new Date(v).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "short" }) : null;

/** Thứ tự các bước của đơn có xe (Cancelled nằm ngoài luồng). */
const STEPS = ["Pending", "Approved", "Viewed", "Deposited", "Confirmed"] as const;
const STEP_LABELS: Record<(typeof STEPS)[number], string> = {
  Pending: "Chờ duyệt",
  Approved: "Đã duyệt",
  Viewed: "Đã xem xe",
  Deposited: "Đã cọc",
  Confirmed: "Đã thanh toán đủ",
};
/** Trạng thái sau Confirmed vẫn coi như đã qua hết các bước. */
const AFTER_CONFIRMED = new Set(["Processing", "Delivered", "Completed"]);

const MAX_HOLD_EXTENSIONS = 2;

function stepIndex(status: string) {
  if (AFTER_CONFIRMED.has(status)) return STEPS.length - 1;
  return STEPS.indexOf(status as (typeof STEPS)[number]);
}

/** Chỉ đơn có xe mới đi theo vòng đời duyệt → xem xe → cọc. */
export function isCarOrder(order: Pick<OrderViewModel, "orderType" | "cars">) {
  return order.orderType !== "Accessory" && (order.cars?.length ?? 0) > 0;
}

type Props = { order: OrderViewModel };

export function OrderLifecycleSection({ order }: Props) {
  // Duyệt/từ chối/xác nhận xem xe/gia hạn: chỉ Sales và SalesManager (backend kiểm lại, kèm quy tắc bốn mắt).
  const role = useAuthStore((s) => s.user?.role);
  const canHandle = role === "Sales" || role === "SalesManager";
  const [action, setAction] = useState<OrderLifecycleAction | null>(null);

  const status = order.orderStatus;
  const current = stepIndex(status);
  const cancelled = status === "Cancelled";
  const hasPayment = order.paymentStatus === "PartialPaid" || order.paymentStatus === "Paid";
  const extensions = order.holdExtensions ?? 0;

  const canApprove = status === "Pending";
  const canReject = ["Pending", "Approved", "Viewed"].includes(status) && !hasPayment;
  const canMarkViewed = status === "Approved";
  const canExtend = status === "Deposited" && extensions < MAX_HOLD_EXTENSIONS;
  const hasAnyAction = canApprove || canReject || canMarkViewed || canExtend;

  return (
    <section>
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">Tiến trình đơn xe</h3>
      <div className="space-y-3 rounded-lg border border-slate-200 p-3 dark:border-slate-700">
        {cancelled ? (
          <p className="text-sm font-medium text-red-600 dark:text-red-300">Đơn đã huỷ.</p>
        ) : (
          <ol className="flex items-center gap-1" aria-label="Các bước của đơn">
            {STEPS.map((step, i) => {
              const done = i <= current;
              return (
                <li key={step} className="flex flex-1 flex-col items-center gap-1 text-center">
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" aria-hidden />
                  ) : (
                    <Circle className="h-4 w-4 text-slate-300 dark:text-slate-600" aria-hidden />
                  )}
                  <span className={`text-[11px] leading-tight ${i === current ? "font-semibold text-slate-800 dark:text-slate-100" : "text-slate-500 dark:text-slate-400"}`}>
                    {STEP_LABELS[step]}
                  </span>
                </li>
              );
            })}
          </ol>
        )}

        <dl className="space-y-1 text-sm">
          {order.approvedAt && (
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500 dark:text-slate-400">Duyệt lúc</dt>
              <dd className="text-slate-700 dark:text-slate-200">{fmtDateTime(order.approvedAt)}</dd>
            </div>
          )}
          <div className="flex justify-between gap-2">
            <dt className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
              <CalendarClock className="h-3.5 w-3.5" aria-hidden /> Lịch xem xe
            </dt>
            <dd className="text-slate-700 dark:text-slate-200">
              {fmtDateTime(order.viewingAt) ?? (status === "Approved" ? "Khách chưa chọn" : "—")}
            </dd>
          </div>
          {order.viewedAt && (
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500 dark:text-slate-400">Đã xem xe lúc</dt>
              <dd className="text-slate-700 dark:text-slate-200">{fmtDateTime(order.viewedAt)}</dd>
            </div>
          )}
          {order.depositRequired != null && (
            <div className="flex justify-between gap-2">
              <dt className="text-slate-500 dark:text-slate-400">Cọc tối thiểu</dt>
              <dd className="font-medium text-slate-800 dark:text-slate-100">{fmtMoney(order.depositRequired)}</dd>
            </div>
          )}
          {order.holdExpiresAt && (
            <div className="flex justify-between gap-2">
              <dt className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                <Timer className="h-3.5 w-3.5" aria-hidden /> Giữ xe đến
              </dt>
              <dd className="text-slate-700 dark:text-slate-200">
                {fmtDateTime(order.holdExpiresAt)} · gia hạn {extensions}/{MAX_HOLD_EXTENSIONS}
              </dd>
            </div>
          )}
        </dl>

        {canHandle && hasAnyAction && (
          <div className="grid grid-cols-2 gap-2 pt-1">
            {canApprove && (
              <button
                type="button"
                onClick={() => setAction("approve")}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
              >
                <ShieldCheck className="h-4 w-4" /> Duyệt đơn
              </button>
            )}
            {canMarkViewed && (
              <button
                type="button"
                onClick={() => setAction("viewed")}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700"
              >
                <Eye className="h-4 w-4" /> Khách đã xem xe
              </button>
            )}
            {canExtend && (
              <button
                type="button"
                onClick={() => setAction("extendHold")}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-amber-600 px-3 py-2 text-sm font-medium text-white hover:bg-amber-700"
              >
                <Timer className="h-4 w-4" /> Gia hạn giữ xe
              </button>
            )}
            {canReject && (
              <button
                type="button"
                onClick={() => setAction("reject")}
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 dark:border-red-700 dark:text-red-300 dark:hover:bg-red-900/30"
              >
                <ThumbsDown className="h-4 w-4" /> Từ chối
              </button>
            )}
          </div>
        )}
        {!canHandle && hasAnyAction && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Duyệt, từ chối, xác nhận xem xe và gia hạn giữ xe do Sales/SalesManager thực hiện.
          </p>
        )}
        {canHandle && status === "Deposited" && extensions >= MAX_HOLD_EXTENSIONS && (
          <p className="text-xs text-amber-700 dark:text-amber-300">Đã gia hạn tối đa {MAX_HOLD_EXTENSIONS} lần.</p>
        )}
      </div>

      <LifecycleActionModal
        open={action !== null}
        orderNumber={order.orderNumber}
        action={action}
        onClose={() => setAction(null)}
      />
    </section>
  );
}
