"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";

import { formatCurrency } from "@soldcars/shared/common/utils/formatCurrency";
import { orderApi, type RecordCashInput, type CheckPaymentApiResponse, type PaymentStatus, type OrderCarDetail, type OrderAccessoryDetail } from "@soldcars/shared/services/api/functions/orders/order.api";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import { useCheckPayment, useRecordCash, useInvoicePdf, useCancelOrder } from "@soldcars/shared/query/order/useOrderQueries";
import { useQuery } from "@tanstack/react-query";
import { orderKeys } from "@soldcars/shared/query/order/keys";

const STAFF_ROLES = ["Admin", "SuperAdmin", "Staff", "Sales", "SalesManager"] as const;

function isHttpStatus(error: unknown, status: number) {
  return (error as { response?: { status?: number } })?.response?.status === status;
}

function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  const config: Record<PaymentStatus, { className: string; label: string }> = {
    Paid:        { className: "bg-green-50 text-green-700",   label: "Đã thanh toán" },
    PartialPaid: { className: "bg-blue-50 text-blue-700",     label: "Thanh toán một phần" },
    Pending:     { className: "bg-amber-50 text-amber-700",   label: "Đang chờ thanh toán" },
    Failed:      { className: "bg-red-50 text-red-700",       label: "Thanh toán thất bại" },
    Refunded:    { className: "bg-purple-50 text-purple-700", label: "Đã hoàn tiền" },
  };
  const { className, label } = config[status] ?? config.Pending;
  return <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>{label}</span>;
}

function PartialProgressBar({ totalPaid, orderTotal }: { totalPaid: number; orderTotal: number }) {
  const pct = orderTotal > 0 ? Math.min(100, Math.round((totalPaid / orderTotal) * 100)) : 0;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs text-slate-500">
        <span>Đã thanh toán</span>
        <span>{pct}%</span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-200">
        <div className="h-2 rounded-full bg-blue-500 transition-all" style={{ width: `${pct}%` }} />
      </div>
      <div className="flex justify-between text-sm">
        <span className="font-semibold text-blue-700">{formatCurrency(totalPaid)}</span>
        <span className="text-slate-500">/ {formatCurrency(orderTotal)}</span>
      </div>
      <p className="text-sm font-medium text-amber-700">
        Còn thiếu: {formatCurrency(Math.max(0, orderTotal - totalPaid))}
      </p>
    </div>
  );
}

function CashModal({
  onClose,
  onSubmit,
  isPending,
}: {
  onClose: () => void;
  onSubmit: (data: RecordCashInput) => void;
  isPending: boolean;
}) {
  const [amount, setAmount] = useState("");
  const [receiptNumber, setReceiptNumber] = useState("");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Number(amount.replace(/\D/g, ""));
    if (!parsed || parsed <= 0) return;
    onSubmit({ amount: parsed, receiptNumber: receiptNumber.trim() || undefined, notes: notes.trim() || undefined });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-sm rounded-2xl bg-white shadow-xl">
        <div className="flex items-center justify-between border-b p-4">
          <h3 className="font-semibold text-slate-900">Ghi tiền mặt</h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600">✕</button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 p-4">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Số tiền <span className="text-red-500">*</span></span>
            <input
              required
              type="text"
              inputMode="numeric"
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
              placeholder="VD: 2000000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Số phiếu thu</span>
            <input
              type="text"
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
              placeholder="VD: PT-2026-001"
              value={receiptNumber}
              onChange={(e) => setReceiptNumber(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Ghi chú</span>
            <textarea
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Khách trả tiền mặt tại showroom..."
            />
          </label>
          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-lg border py-2 text-sm"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isPending}
              className="flex-1 rounded-lg bg-slate-800 py-2 text-sm font-medium text-white hover:bg-slate-700 disabled:opacity-50"
            >
              {isPending ? "Đang ghi..." : "Xác nhận"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function CustomerOrderDetailPage() {
  const params = useParams<{ orderNumber?: string }>();
  const orderNumber = params?.orderNumber ?? "";
  const [pollExpired, setPollExpired] = useState(false);
  const [checkResult, setCheckResult] = useState<CheckPaymentApiResponse | null>(null);
  const [showCashModal, setShowCashModal] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);

  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const canViewOrder = Boolean(accessToken) && user?.role === "Customer";
  const canRecordCash = user?.role != null && (STAFF_ROLES as readonly string[]).includes(user.role);
  const pollUntil = useMemo(() => Date.now() + 5 * 60 * 1000, [orderNumber]);

  const detail = useQuery({
    queryKey: orderNumber ? orderKeys.detail(orderNumber) : ["orders", "detail", "none"],
    enabled: Boolean(orderNumber) && canViewOrder,
    queryFn: ({ signal }) => orderApi.detail(orderNumber, { signal }),
    refetchInterval: (query) => {
      const status = query.state.data?.paymentStatus;
      if (status === "Paid" || status === "Failed") return false;
      if (Date.now() >= pollUntil) {
        setPollExpired(true);
        return false;
      }
      return 5_000;
    },
  });

  const payment = useQuery({
    queryKey: orderNumber ? orderKeys.paymentInfo(orderNumber) : ["orders", "payment-info", "none"],
    enabled: Boolean(orderNumber) && canViewOrder && detail.data?.paymentStatus !== "Paid",
    queryFn: ({ signal }) => orderApi.paymentInfo(orderNumber, { signal }),
    retry: false,
  });

  const checkPayment = useCheckPayment(orderNumber);
  const recordCash = useRecordCash(orderNumber);
  const invoicePdf = useInvoicePdf(orderNumber);
  const cancelOrder = useCancelOrder(orderNumber);

  const order = detail.data;
  const pay = payment.data;
  const isPending =
    (order?.paymentStatus === "Pending" || order?.paymentStatus === "PartialPaid") &&
    order?.orderStatus !== "Cancelled";

  useEffect(() => {
    setPollExpired(false);
    setCheckResult(null);
  }, [orderNumber]);

  const handleCheck = () => {
    checkPayment.mutate(undefined, {
      onSuccess: (result) => setCheckResult(result),
    });
  };

  const handleRecordCash = (data: RecordCashInput) => {
    recordCash.mutate(data, { onSuccess: () => setShowCashModal(false) });
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/orders" className="text-sm font-medium text-blue-700 hover:underline">
        ← Quay lại đơn hàng
      </Link>

      {!canViewOrder ? (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Vui lòng đăng nhập bằng tài khoản Customer để xem đơn hàng.
        </div>
      ) : detail.isLoading ? (
        <div className="mt-6 text-center text-slate-600">Đang tải...</div>
      ) : detail.error ? (
        <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          Lỗi: {detail.error.message}
        </div>
      ) : order ? (
        <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">

          {/* Thông tin đơn hàng */}
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <h1 className="text-2xl font-bold text-slate-900">{order.orderNumber}</h1>
                <PaymentStatusBadge status={order.paymentStatus} />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div><span className="text-slate-500">Trạng thái:</span> <b>{order.orderStatus}</b></div>
                <div><span className="text-slate-500">Loại đơn:</span> <b>{order.orderType}</b></div>
                <div><span className="text-slate-500">Phương thức:</span> <b>{order.paymentMethod}</b></div>
                {order.paymentDate && (
                  <div><span className="text-slate-500">Ngày TT:</span> <b>{new Date(order.paymentDate).toLocaleString("vi-VN")}</b></div>
                )}
              </div>
              <div className="mt-5 border-t pt-4">
                <div className="flex justify-between text-sm">
                  <span>Tạm tính</span>
                  <span>{formatCurrency(order.subTotal)}</span>
                </div>
                <div className="mt-2 flex justify-between text-sm">
                  <span>Thuế</span>
                  <span>{formatCurrency(order.taxAmount ?? 0)}</span>
                </div>
                {order.discountAmount ? (
                  <div className="mt-2 flex justify-between text-sm">
                    <span>Giảm giá</span>
                    <span>-{formatCurrency(order.discountAmount)}</span>
                  </div>
                ) : null}
                <div className="mt-3 flex justify-between text-lg font-bold text-blue-700">
                  <span>Tổng đơn</span>
                  <span>{formatCurrency(order.totalAmount)}</span>
                </div>
              </div>
            </div>

            {/* ── Sản phẩm trong đơn ── */}
            {(order.cars?.length > 0 || order.accessories?.length > 0) && (
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <h2 className="mb-3 text-sm font-semibold text-slate-700">Sản phẩm</h2>
                <div className="space-y-2">
                  {order.cars?.map((car: OrderCarDetail) => (
                    <div key={car.carID} className="flex items-start justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2.5 text-sm">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-slate-900 truncate">{car.carName}</p>
                        <p className="text-xs text-slate-500">{car.carBrand} · {car.carModel}</p>
                        {car.carVIN && <p className="text-xs text-slate-400">VIN: {car.carVIN}</p>}
                        {car.discountAmount > 0 && (
                          <p className="text-xs text-green-600">Giảm: -{formatCurrency(car.discountAmount)}</p>
                        )}
                      </div>
                      <span className="shrink-0 font-semibold text-slate-800">{formatCurrency(car.totalPrice)}</span>
                    </div>
                  ))}
                  {order.accessories?.map((acc: OrderAccessoryDetail) => (
                    <div key={acc.accessoryID} className="flex items-start justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2.5 text-sm">
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-slate-900 truncate">{acc.accessoryName}</p>
                        <p className="text-xs text-slate-500">Mã: {acc.accessoryCode} · x{acc.quantity} · {formatCurrency(acc.unitPrice)}/cái</p>
                      </div>
                      <span className="shrink-0 font-semibold text-slate-800">{formatCurrency(acc.totalPrice)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Thông tin trả góp ── */}
            {order.isInstallment && (
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
                <h2 className="mb-3 text-sm font-semibold text-blue-800">Thông tin trả góp</h2>
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-600">Kỳ hạn</span>
                    <span className="font-medium text-slate-900">{order.installmentMonths} tháng</span>
                  </div>
                  {order.downPayment != null && (
                    <div className="flex justify-between">
                      <span className="text-slate-600">Tiền đặt cọc</span>
                      <span className="font-medium text-slate-900">{formatCurrency(order.downPayment)}</span>
                    </div>
                  )}
                  {order.monthlyPayment != null && (
                    <div className="flex justify-between border-t border-blue-200 pt-2">
                      <span className="font-semibold text-slate-700">Mỗi tháng trả</span>
                      <span className="text-base font-bold text-blue-700">{formatCurrency(order.monthlyPayment)}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Panel thanh toán */}
          <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="font-semibold text-slate-900">Thanh toán</h2>

            {/* Paid */}
            {order.paymentStatus === "Paid" && (
              <div className="space-y-3">
                <p className="text-sm font-medium text-green-700">✓ Đơn hàng đã được thanh toán đủ.</p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={invoicePdf.isPending}
                    onClick={() => invoicePdf.mutate({ action: "open" })}
                    className="flex-1 rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 disabled:opacity-50"
                  >
                    {invoicePdf.isPending ? "Đang tải..." : "Xem hóa đơn PDF"}
                  </button>
                  <button
                    type="button"
                    disabled={invoicePdf.isPending}
                    onClick={() => invoicePdf.mutate({ action: "download" })}
                    className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                  >
                    {invoicePdf.isPending ? "Đang tải..." : "Tải hóa đơn PDF"}
                  </button>
                </div>
              </div>
            )}

            {/* PartialPaid — progress bar từ checkResult hoặc order total */}
            {order.paymentStatus === "PartialPaid" && (
              <PartialProgressBar
                totalPaid={checkResult?.data?.totalPaid ?? 0}
                orderTotal={checkResult?.data?.orderTotal ?? order.totalAmount}
              />
            )}

            {/* QR cho Pending */}
            {order.paymentStatus === "Pending" && (
              payment.isLoading ? (
                <p className="text-sm text-slate-600">Đang tải QR...</p>
              ) : pay ? (
                <div className="space-y-3">
                  {pay.qrImageUrl && (
                    <img
                      className="mx-auto h-44 w-44 rounded-lg border border-slate-100 object-contain"
                      src={pay.qrImageUrl}
                      alt="QR thanh toán"
                    />
                  )}
                  <div className="rounded-lg bg-slate-50 p-3 space-y-1.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Ngân hàng</span>
                      <span className="font-medium">{pay.bankName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Số TK</span>
                      <span className="font-medium">{pay.bankAccount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Số tiền</span>
                      <span className="font-semibold text-blue-700">
                        {pay.amount != null ? formatCurrency(pay.amount) : "—"}
                      </span>
                    </div>
                    <div className="flex justify-between items-start gap-2">
                      <span className="text-slate-500 shrink-0">Nội dung CK</span>
                      <span className="font-mono font-bold text-blue-700 select-all text-right">
                        {pay.transferContent}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-400">⚠ Nhập đúng nội dung để hệ thống tự xác nhận.</p>
                </div>
              ) : isHttpStatus(payment.error, 404) ? (
                <p className="text-sm text-slate-600">Không còn thông tin QR.</p>
              ) : null
            )}

            {/* Kết quả check-payment */}
            {checkResult && (
              <div className={`rounded-lg p-3 text-sm ${
                checkResult.success
                  ? "bg-green-50 text-green-700"
                  : checkResult.errorCode === "PartialPayment"
                  ? "bg-blue-50 text-blue-700"
                  : "bg-amber-50 text-amber-700"
              }`}>
                {checkResult.success
                  ? "✓ Xác nhận thanh toán thành công!"
                  : checkResult.errorCode === "PartialPayment"
                  ? checkResult.message
                  : checkResult.errorCode === "NotFound"
                  ? "Chưa tìm thấy giao dịch khớp. Vui lòng thử lại sau 1-2 phút."
                  : checkResult.errorCode === "ExternalError"
                  ? "Lỗi kết nối SePay. Vui lòng thử lại sau."
                  : checkResult.message ?? "Vui lòng thử lại."}
              </div>
            )}

            {/* Nút đối soát online — Pending hoặc PartialPaid */}
            {isPending && (
              <button
                type="button"
                disabled={checkPayment.isPending}
                className="w-full rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50 disabled:opacity-50"
                onClick={handleCheck}
              >
                {checkPayment.isPending
                  ? "Đang kiểm tra..."
                  : pollExpired
                  ? "Kiểm tra lại giao dịch"
                  : "Tôi đã chuyển khoản — Kiểm tra"}
              </button>
            )}

            {/* Nút ghi tiền mặt — Staff/Admin only */}
            {isPending && canRecordCash && (
              <button
                type="button"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                onClick={() => setShowCashModal(true)}
              >
                Ghi tiền mặt
              </button>
            )}

            {/* Nút hủy đơn — Customer, chỉ khi Pending và chưa thanh toán */}
            {order.paymentStatus === "Pending" && order.orderStatus === "Pending" && canViewOrder && (
              <button
                type="button"
                onClick={() => setShowCancelConfirm(true)}
                className="w-full rounded-lg border border-red-200 px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                Hủy đơn hàng
              </button>
            )}
          </div>
        </div>
      ) : null}

      {showCashModal && (
        <CashModal
          onClose={() => setShowCashModal(false)}
          onSubmit={handleRecordCash}
          isPending={recordCash.isPending}
        />
      )}

      {showCancelConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white shadow-xl">
            <div className="p-5">
              <h3 className="text-base font-semibold text-slate-900">Xác nhận hủy đơn hàng</h3>
              <p className="mt-2 text-sm text-slate-600">
                Bạn có chắc muốn hủy đơn <strong>{orderNumber}</strong>? Xe đang giữ chỗ sẽ được
                giải phóng. Thao tác này không thể hoàn tác.
              </p>
            </div>
            <div className="flex gap-2 border-t px-5 py-4">
              <button
                type="button"
                onClick={() => setShowCancelConfirm(false)}
                className="flex-1 rounded-lg border px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Không hủy
              </button>
              <button
                type="button"
                disabled={cancelOrder.isPending}
                onClick={() =>
                  cancelOrder.mutate(undefined, {
                    onSuccess: () => setShowCancelConfirm(false),
                  })
                }
                className="flex-1 rounded-lg bg-red-600 px-3 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
              >
                {cancelOrder.isPending ? "Đang hủy..." : "Hủy đơn"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
