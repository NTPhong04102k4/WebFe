"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { formatCurrency } from "@soldcars/shared/common/utils/formatCurrency";
import { orderApi } from "@soldcars/shared/services/api/functions/orders/order.api";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import type { OrderViewModel } from "@soldcars/shared/services/api/functions/orders/order.api";
import { toFriendlyErrorMessage } from "@/lib/errorMessage";
import {
  getOrderStatusBadgeClass,
  getOrderStatusLabel,
  getOrderTypeLabel,
  getPaymentStatusBadgeClass,
  getPaymentStatusLabel,
  isAwaitingPayment,
} from "@/lib/orderStatus";

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  BANK_TRANSFER: "Chuyển khoản",
  NAPAS_BANK_TRANSFER: "Chuyển khoản (Napas)",
  CASH: "Tiền mặt",
  MIXED: "Kết hợp",
};

function OrderStatusBadge({ status }: { status: string | null | undefined }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${getOrderStatusBadgeClass(status)}`}
    >
      {getOrderStatusLabel(status)}
    </span>
  );
}

function PaymentStatusBadge({ status }: { status: string | null | undefined }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 text-xs font-medium ${getPaymentStatusBadgeClass(status)}`}
    >
      {getPaymentStatusLabel(status)}
    </span>
  );
}

function paymentMethodLabel(method: string) {
  return PAYMENT_METHOD_LABEL[method] ?? method;
}

interface OrderItemPreview {
  key: string;
  name: string;
  imagePath?: string | null;
  quantity: number;
  unitPrice: number;
}

function getOrderItems(order: OrderViewModel): OrderItemPreview[] {
  const cars = (order.cars ?? []).map((car) => ({
    key: `car-${car.carID}`,
    name: car.carName,
    imagePath: car.carImagePath,
    quantity: 1,
    unitPrice: car.unitPrice,
  }));
  const accessories = (order.accessories ?? []).map((acc) => ({
    key: `acc-${acc.accessoryID}`,
    name: acc.accessoryName,
    imagePath: acc.accessoryImagePath,
    quantity: acc.quantity,
    unitPrice: acc.unitPrice,
  }));
  return [...cars, ...accessories];
}

function OrderItemsPreview({ order }: { order: OrderViewModel }) {
  const items = getOrderItems(order);
  if (items.length === 0) return null;

  const visible = items.slice(0, 2);
  const remaining = items.length - visible.length;

  return (
    <div className="mt-2 space-y-1.5">
      {visible.map((item) => (
        <div key={item.key} className="flex items-center gap-2 text-sm">
          {item.imagePath ? (
            <img
              src={item.imagePath}
              alt={item.name}
              className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 object-cover"
            />
          ) : (
            <div className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 bg-slate-100" />
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-slate-800">{item.name}</p>
            <p className="text-xs text-slate-500">
              x{item.quantity} · {formatCurrency(item.unitPrice)}
            </p>
          </div>
        </div>
      ))}
      {remaining > 0 && (
        <p className="text-xs text-slate-400">+{remaining} sản phẩm khác</p>
      )}
    </div>
  );
}

export default function CustomerOrdersPage() {
  const user = useAuthStore((state) => state.user);
  const accessToken = useAuthStore((state) => state.accessToken);
  const canLoad = Boolean(accessToken) && user?.role === "Customer";

  const [page, setPage] = useState(1);
  const pageSize = 10;

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["customer-orders", "my-orders", page, pageSize],
    queryFn: ({ signal }) => orderApi.myOrders({ page, pageSize }, { signal }),
    enabled: canLoad,
    placeholderData: keepPreviousData,
  });

  const orders = data?.data ?? [];
  const totalCount = data?.totalCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));

  useEffect(() => {
    if (data && page > totalPages) {
      setPage(totalPages);
    }
  }, [data, page, totalPages]);

  const pending = orders.filter(isAwaitingPayment);
  const rest = orders.filter((o) => !isAwaitingPayment(o));

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-slate-900">Đơn hàng của tôi</h1>

      {!canLoad ? (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Vui lòng đăng nhập bằng tài khoản Customer để xem đơn hàng.
        </div>
      ) : isLoading ? (
        <div className="mt-6 text-center text-slate-600">Đang tải...</div>
      ) : error ? (
        <div className="mt-6 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between">
          <span>
            {toFriendlyErrorMessage(error, "Không tải được danh sách đơn hàng.")}
          </span>
          <button
            type="button"
            onClick={() => void refetch()}
            className="self-start rounded-lg border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 sm:self-auto"
          >
            Thử lại
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          Chưa có đơn hàng nào.{" "}
          <Link href="/cars" className="text-blue-600 underline">Mua xe ngay</Link>
        </div>
      ) : (
        <div className="mt-6 space-y-6">

          {/* ─── Pending — cần thanh toán ─── */}
          {pending.length > 0 && (
            <section>
              <h2 className="mb-2 flex items-center gap-2 text-sm font-semibold text-amber-700">
                <span className="inline-block h-2 w-2 rounded-full bg-amber-500" />
                Cần thanh toán ({pending.length})
              </h2>
              <div className="overflow-hidden rounded-xl border border-amber-200 bg-white divide-y divide-amber-100">
                {pending.map((order) => (
                  <div
                    key={order.orderID}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-slate-900">{order.orderNumber}</span>
                        <OrderStatusBadge status={order.orderStatus} />
                        <PaymentStatusBadge status={order.paymentStatus} />
                      </div>
                      <div className="text-sm text-slate-500">
                        {getOrderTypeLabel(order.orderType)} • {paymentMethodLabel(order.paymentMethod)} •{" "}
                        <span className="font-semibold text-blue-700">
                          {formatCurrency(order.totalAmount)}
                        </span>
                      </div>
                      {order.paymentStatus === "PartialPaid" && (
                        <p className="text-xs text-blue-600">Đã thanh toán một phần — vào đơn để xem tiến trình</p>
                      )}
                      <OrderItemsPreview order={order} />
                    </div>
                    <Link
                      href={`/orders/${order.orderNumber}`}
                      className="shrink-0 rounded-lg bg-amber-500 px-4 py-2 text-center text-sm font-semibold text-white hover:bg-amber-600"
                    >
                      Tiếp tục thanh toán
                    </Link>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ─── Các đơn còn lại ─── */}
          {rest.length > 0 && (
            <section>
              {pending.length > 0 && (
                <h2 className="mb-2 text-sm font-semibold text-slate-500">Lịch sử đơn hàng</h2>
              )}
              <div className="overflow-hidden rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
                {rest.map((order) => (
                  <Link
                    key={order.orderID}
                    href={`/orders/${order.orderNumber}`}
                    className="flex flex-col gap-2 p-4 hover:bg-slate-50 sm:flex-row sm:items-start sm:justify-between"
                  >
                    <div className="flex min-w-0 flex-1 flex-col gap-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-slate-900">{order.orderNumber}</span>
                        <OrderStatusBadge status={order.orderStatus} />
                        <PaymentStatusBadge status={order.paymentStatus} />
                      </div>
                      <span className="text-sm text-slate-500">
                        {getOrderTypeLabel(order.orderType)} • {paymentMethodLabel(order.paymentMethod)}
                      </span>
                      <OrderItemsPreview order={order} />
                    </div>
                    <span className="shrink-0 font-semibold text-blue-700">
                      {formatCurrency(order.totalAmount)}
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {totalPages > 1 && (
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
              <button
                type="button"
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Trước
              </button>
              <div className="text-sm text-slate-600">
                Trang <strong className="font-semibold text-slate-900">{page}</strong> / {totalPages}
              </div>
              <button
                type="button"
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              >
                Sau
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
