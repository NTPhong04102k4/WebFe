"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Ban,
  Check,
  CheckCircle2,
  Crown,
  History,
  Layers,
  RefreshCw,
  X,
  XCircle,
} from "lucide-react";
import { notify } from "@ntphong04102k4/core-sdk";
import {
  useMySubscription,
  usePremiumMutations,
} from "@soldcars/shared/query/premium/usePremiumQueries";
import { formatCurrency } from "@soldcars/shared/common/utils/formatCurrency";
import type { SubscribeResponseData } from "@soldcars/shared/services/api/functions/premium/premium.types";

export function SubscriptionSection() {
  const router = useRouter();
  const subscription = useMySubscription();
  const { cancel, cancelPending, renew, activateSubscription } = usePremiumMutations();
  const [renewQrData, setRenewQrData] = useState<SubscribeResponseData | null>(null);

  const sub = subscription.data;
  const isActive    = sub?.isActive === true;
  const isPending   = sub != null && !sub.isActive && !!sub.paymentReference;
  const isCancelled = isActive && !!sub?.deprecatedAt;
  const isExpired   = isActive && (sub?.daysRemaining ?? 1) <= 0;
  const isNearExpiry = isActive && !isExpired && (sub?.daysRemaining ?? 99) <= 7;

  const handleCancel = () => {
    cancel.mutate(undefined, {
      onSuccess: () => notify.success("Đã hủy gia hạn tự động."),
    });
  };

  const handleRenew = () => {
    renew.mutate(undefined, {
      onSuccess: (data) => setRenewQrData(data),
    });
  };

  const handleActivatePending = () => {
    if (!sub?.paymentReference) return;
    activateSubscription.mutate(
      { paymentReference: sub.paymentReference },
      {
        onSuccess: () => notify.success("Kích hoạt gói thành công!"),
      }
    );
  };

  const handleActivateRenew = () => {
    if (!renewQrData?.subscription.paymentReference) return;
    activateSubscription.mutate(
      { paymentReference: renewQrData.subscription.paymentReference },
      {
        onSuccess: () => {
          notify.success("Gia hạn thành công!");
          setRenewQrData(null);
        },
      }
    );
  };

  if (subscription.isLoading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="h-4 w-32 animate-pulse rounded bg-slate-200" />
        <div className="mt-3 h-16 animate-pulse rounded-lg bg-slate-100" />
      </div>
    );
  }

  if (!sub) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold text-slate-900">Gói thành viên</h2>
        <div className="mt-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 p-5">
          <p className="text-sm font-medium text-slate-700">Bạn chưa đăng ký gói Premium nào.</p>
          <ul className="mt-3 space-y-1.5">
            {[
              "Giảm đến 10% tiền dịch vụ xưởng, tuỳ gói",
              "Cộng điểm hạng thành viên",
              "Xem nhiều xe hơn trên mỗi trang",
            ].map((benefit) => (
              <li key={benefit} className="flex items-center gap-2 text-sm text-slate-600">
                <Check className="h-4 w-4 shrink-0 text-blue-500" />
                {benefit}
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={() => router.push("/premium")}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Khám phá các gói
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    );
  }

  const statusBadge = isExpired
    ? { label: "Đã hết hạn", cls: "bg-red-100 text-red-600" }
    : isCancelled
    ? { label: "Đã hủy gia hạn", cls: "bg-slate-100 text-slate-500" }
    : isActive
    ? { label: "Đang hoạt động", cls: "bg-green-100 text-green-700" }
    : { label: "Chờ thanh toán", cls: "bg-yellow-100 text-yellow-700" };

  const cardGradient = isExpired
    ? "bg-gradient-to-r from-slate-500 to-slate-700"
    : "bg-gradient-to-r from-blue-600 to-indigo-600";

  const endDate = new Date(sub.endDate).toLocaleDateString("vi-VN");

  return (
    <>
      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-slate-900">Gói thành viên</h2>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${statusBadge.cls}`}>
            {statusBadge.label}
          </span>
        </div>

        {/* Near-expiry warning */}
        {isNearExpiry && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
            <div>
              <p className="text-sm font-medium text-amber-800">
                Gói sắp hết hạn trong <strong>{sub.daysRemaining} ngày</strong>
              </p>
              <p className="mt-0.5 text-xs text-amber-600">
                Gia hạn sớm để không gián đoạn dịch vụ.
              </p>
            </div>
          </div>
        )}

        {/* Expired warning */}
        {isExpired && (
          <div className="mt-3 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
            <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
            <div>
              <p className="text-sm font-medium text-red-800">
                Gói đã hết hạn vào <strong>{endDate}</strong>
              </p>
              <p className="mt-0.5 text-xs text-red-600">
                Gia hạn ngay để tiếp tục sử dụng các tính năng Premium.
              </p>
            </div>
          </div>
        )}

        <div className={`mt-4 rounded-xl ${cardGradient} p-5 text-white`}>
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider opacity-75">
                {sub.subscriptionType === "Monthly" ? "Hàng tháng" : "Hàng năm"}
              </p>
              <p className="mt-1 text-xl font-bold">{sub.planName}</p>
            </div>
            <Layers className="h-8 w-8 opacity-30" />
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-white/15 px-3 py-2">
              <p className="text-xs opacity-75">Hết hạn</p>
              <p className="mt-0.5 text-sm font-semibold">{endDate}</p>
            </div>
            <div className="rounded-lg bg-white/15 px-3 py-2">
              <p className="text-xs opacity-75">Còn lại</p>
              <p className="mt-0.5 text-sm font-semibold">
                {isExpired ? "Đã hết hạn" : `${sub.daysRemaining} ngày`}
              </p>
            </div>
          </div>
        </div>

        {/* PENDING — hiện mã chuyển khoản */}
        {isPending && (
          <div className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
            <p className="text-xs font-medium text-amber-700">
              Nội dung chuyển khoản:{" "}
              <strong className="font-mono">{sub.paymentReference}</strong>
            </p>
            <p className="mt-0.5 text-xs text-amber-600">
              Số tiền: {formatCurrency(sub.price)}
            </p>
          </div>
        )}

        {isCancelled && (
          <p className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-500">
            Gói đã hủy — còn hiệu lực đến{" "}
            <strong>{endDate}</strong>. Bạn có thể gia hạn bất kỳ lúc nào.
          </p>
        )}

        <div className="mt-4 flex flex-wrap gap-2">
          {isActive && (isExpired || isNearExpiry) && (
            <button
              type="button"
              onClick={handleRenew}
              disabled={renew.isPending}
              className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-sm font-semibold text-white disabled:opacity-50 ${
                isExpired
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              <RefreshCw className="h-4 w-4" />
              {renew.isPending ? "Đang xử lý..." : isExpired ? "Gia hạn ngay" : "Gia hạn gói"}
            </button>
          )}
          {isPending && (
            <>
              <button
                type="button"
                onClick={handleActivatePending}
                disabled={activateSubscription.isPending}
                className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-1.5 text-sm font-medium text-white hover:bg-amber-700 disabled:opacity-50"
              >
                <CheckCircle2 className="h-4 w-4" />
                {activateSubscription.isPending ? "Đang kiểm tra..." : "Tôi đã chuyển khoản"}
              </button>
              <button
                type="button"
                onClick={() => cancelPending.mutate(undefined, {
                  onSuccess: () => notify.success("Đã hủy đơn chờ thanh toán."),
                })}
                disabled={cancelPending.isPending}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
              >
                <X className="h-4 w-4" />
                {cancelPending.isPending ? "..." : "Hủy đơn chờ"}
              </button>
            </>
          )}
          {/* Ẩn nút Hủy khi đã hết hạn hoặc đã cancelled */}
          {isActive && !isExpired && !isCancelled && sub.autoRenew && (
            <button
              type="button"
              onClick={handleCancel}
              disabled={cancel.isPending}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              <Ban className="h-4 w-4" />
              {cancel.isPending ? "Đang hủy..." : "Hủy gia hạn"}
            </button>
          )}
          {!isExpired && (
            <button
              type="button"
              onClick={() => router.push("/premium")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <Crown className="h-4 w-4" />
              Đổi gói
            </button>
          )}
          <Link
            href="/premium/history"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <History className="h-4 w-4" />
            Lịch sử gói
          </Link>
        </div>

        {isActive && !isExpired && sub.autoRenew && (
          <p className="mt-3 text-xs text-slate-400">
            Gia hạn tự động vào {endDate}. Bạn có thể hủy bất kỳ lúc nào.
          </p>
        )}
      </div>

      {/* Modal QR gia hạn */}
      {renewQrData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b px-6 py-4">
              <h2 className="text-lg font-semibold text-slate-900">Thanh toán gia hạn</h2>
              <button
                type="button"
                onClick={() => setRenewQrData(null)}
                aria-label="Đóng"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4 px-6 py-5">
              <div className="flex justify-center">
                <img
                  src={renewQrData.payment.qrImageUrl}
                  alt="QR gia hạn"
                  className="h-52 w-52 rounded-xl border object-contain shadow-sm"
                />
              </div>
              <div className="rounded-xl bg-slate-50 p-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 shrink-0">Ngân hàng</span>
                  <span className="font-semibold text-slate-900">{renewQrData.payment.bankName}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 shrink-0">Số tài khoản</span>
                  <span className="font-semibold text-slate-900">{renewQrData.payment.bankAccount}</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-slate-500 shrink-0">Số tiền</span>
                  <span className="font-bold text-blue-700">{formatCurrency(renewQrData.payment.amount)}</span>
                </div>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-slate-500 shrink-0">Nội dung CK</span>
                  <span className="font-semibold text-slate-900 text-right break-all">
                    {renewQrData.payment.transferContent}
                  </span>
                </div>
              </div>
              <p className="text-center text-xs text-slate-500">
                QR hết hạn lúc {new Date(renewQrData.payment.expiredAt).toLocaleString("vi-VN")}
              </p>
            </div>

            <div className="flex gap-3 border-t px-6 py-4">
              <button
                onClick={() => setRenewQrData(null)}
                className="flex-1 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Để sau
              </button>
              <button
                onClick={handleActivateRenew}
                disabled={activateSubscription.isPending}
                className="flex-1 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
              >
                {activateSubscription.isPending ? "Đang kiểm tra..." : "Tôi đã chuyển khoản"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
