import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SEARCH_STALE_MS } from "@soldcars/shared/query/queryClient";
import {
  orderApi,
  type AdminOrderListParams,
  type RecordCashInput,
} from "@soldcars/shared/services/api/functions/orders/order.api";
import { downloadPdfBlob, openPdfInNewTab } from "@soldcars/shared/common/utils/pdfBlob";
import { orderKeys } from "./keys";

export function useAdminOrders(params: AdminOrderListParams) {
  return useQuery({
    queryKey: orderKeys.adminList(params),
    queryFn: ({ signal }) => orderApi.list(params, { signal }),
    staleTime: SEARCH_STALE_MS,
    placeholderData: keepPreviousData,
  });
}

export function useMyOrders(params: Pick<AdminOrderListParams, "page" | "pageSize"> = { page: 1, pageSize: 20 }) {
  return useQuery({
    queryKey: orderKeys.myOrders(params),
    queryFn: ({ signal }) => orderApi.myOrders(params, { signal }),
    staleTime: SEARCH_STALE_MS,
    placeholderData: keepPreviousData,
  });
}

export function useOrderDetail(orderNumber: string | null) {
  return useQuery({
    queryKey: orderNumber ? orderKeys.detail(orderNumber) : ["orders", "detail", "none"],
    queryFn: ({ signal }) => orderApi.detail(orderNumber!, { signal }),
    enabled: orderNumber != null,
  });
}

export function useOrderPaymentInfo(orderNumber: string | null, enabled = true) {
  return useQuery({
    queryKey: orderNumber ? orderKeys.paymentInfo(orderNumber) : ["orders", "payment-info", "none"],
    queryFn: ({ signal }) => orderApi.paymentInfo(orderNumber!, { signal }),
    enabled: orderNumber != null && enabled,
    retry: false,
  });
}

/**
 * Đối soát thanh toán online — trả về `CheckPaymentApiResponse` (success/errorCode/data).
 * Khi có giao dịch mới (dù partial), invalidate order detail để UI cập nhật badge status.
 */
export function useCheckPayment(orderNumber: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => orderApi.checkPayment(orderNumber),
    onSuccess: (result) => {
      // Invalidate nếu trạng thái thực sự thay đổi (Paid hoặc PartialPaid có giao dịch mới)
      const changed = result.success || (result.data && (result.data.newTransactions ?? 0) > 0);
      if (changed) {
        queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderNumber) });
      }
    },
  });
}

/**
 * Ghi tiền mặt — Staff/Admin/Sales only.
 * Invalidate order detail sau khi ghi thành công.
 */
export function useRecordCash(orderNumber: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: RecordCashInput) => orderApi.recordCash(orderNumber, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderNumber) });
    },
  });
}

export function useSendInvoice(orderNumber: string) {
  return useMutation({
    mutationFn: () => orderApi.sendInvoice(orderNumber),
  });
}

export function useInvoicePdf(orderNumber: string) {
  return useMutation({
    mutationFn: ({ action }: { action: "open" | "download" }) =>
      orderApi.invoicePdf(orderNumber),
    onSuccess: (blob, { action }) => {
      if (action === "open") {
        openPdfInNewTab(blob);
      } else {
        downloadPdfBlob(blob, `HoaDon_${orderNumber}.pdf`);
      }
    },
  });
}

export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    // Backend đã chuyển route sang tra theo orderNumber thay vì id tuần tự.
    mutationFn: ({ orderNumber, status, notes }: { orderNumber: string; status: string; notes?: string }) =>
      orderApi.updateStatus(orderNumber, { status, notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
}

export function useCancelOrder(orderNumber: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => orderApi.cancelOrder(orderNumber),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderNumber) });
      queryClient.invalidateQueries({ queryKey: ["customer-orders"] });
    },
  });
}

/** GET /orders/payment/revenue-report — chỉ SalesManager; truyền enabled = false cho role khác. */
export function useRevenue(
  params: { fromDate?: string; toDate?: string; groupBy?: string },
  options: { enabled?: boolean } = {}
) {
  return useQuery({
    queryKey: orderKeys.revenue(params),
    queryFn: ({ signal }) => orderApi.revenue(params, { signal }),
    staleTime: 5 * 60_000,
    enabled: options.enabled ?? true,
  });
}
