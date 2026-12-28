import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SEARCH_STALE_MS } from "@soldcars/shared/query/queryClient";
import {
  orderApi,
  type AdminOrderListParams,
  type RecordCashInput,
  type OrderStaffActionInput,
  type PromoCodeInput,
  type RefundListParams,
  type CreateRefundInput,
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
    mutationFn: (reason?: string) => orderApi.cancelOrder(orderNumber, reason),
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

// ─── Vòng đời đơn có xe ────────────────────────────────────────────────────

export type OrderLifecycleAction = "approve" | "reject" | "viewed" | "extendHold";

/**
 * Thao tác của Sales/SalesManager trên đơn có xe: duyệt, từ chối, xác nhận đã xem xe, gia hạn giữ xe.
 * Thành công thì làm mới cả danh sách lẫn chi tiết đơn.
 */
export function useOrderLifecycleAction(orderNumber: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ action, body }: { action: OrderLifecycleAction; body: OrderStaffActionInput }) => {
      switch (action) {
        case "approve":
          return orderApi.approve(orderNumber, body);
        case "reject":
          return orderApi.reject(orderNumber, body);
        case "viewed":
          return orderApi.markViewed(orderNumber, body);
        case "extendHold":
          return orderApi.extendHold(orderNumber, body);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.all });
    },
  });
}

/** Khách chọn lịch xem/lái thử xe cho đơn đã được duyệt. */
export function useScheduleViewing(orderNumber: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (startAt: string) => orderApi.scheduleViewing(orderNumber, startAt),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderNumber) });
      queryClient.invalidateQueries({ queryKey: ["customer-orders"] });
    },
  });
}

/** Lịch trả góp; chỉ gọi khi đơn là trả góp (enabled). */
export function useInstallmentSchedule(orderNumber: string | null, enabled = true) {
  return useQuery({
    queryKey: orderKeys.installments(orderNumber ?? ""),
    queryFn: ({ signal }) => orderApi.installments(orderNumber!, { signal }),
    enabled: Boolean(orderNumber) && enabled,
    retry: false,
  });
}

/** Nhân viên thu tiền kỳ trả góp (tiền mặt, phân bổ FIFO). */
export function usePayInstallment(orderNumber: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (body: RecordCashInput) => orderApi.payInstallment(orderNumber, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.installments(orderNumber) });
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderNumber) });
    },
  });
}

// ─── Điều khoản cọc + hoàn cọc (QĐ-38, QĐ-41…QĐ-44) ─────────────────────────

/** Điều khoản đặt cọc/hoàn cọc hiện hành (công khai). */
export function useDepositTerms(enabled = true) {
  return useQuery({
    queryKey: orderKeys.depositTerms(),
    queryFn: ({ signal }) => orderApi.depositTerms({ signal }),
    enabled,
    staleTime: 5 * 60_000,
  });
}

/** Khách đồng ý điều khoản; xong thì tải lại đơn và mã QR cọc. */
export function useAcceptDepositTerms(orderNumber: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (version: number) => orderApi.acceptDepositTerms(orderNumber, version),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: orderKeys.detail(orderNumber) });
      queryClient.invalidateQueries({ queryKey: orderKeys.paymentInfo(orderNumber) });
    },
  });
}

/** Danh sách yêu cầu hoàn cọc (Kế toán, SalesManager). */
export function useRefundRequests(params: RefundListParams, enabled = true) {
  return useQuery({
    queryKey: orderKeys.refunds(params),
    queryFn: ({ signal }) => orderApi.refunds(params, { signal }),
    enabled,
  });
}

/** Tạo / duyệt / xác nhận chuyển tiền hoàn; xong thì tải lại danh sách và đơn liên quan. */
export function useRefundMutations() {
  const queryClient = useQueryClient();
  const refresh = () => queryClient.invalidateQueries({ queryKey: orderKeys.all });
  return {
    create: useMutation({
      mutationFn: ({ orderNumber, body }: { orderNumber: string; body: CreateRefundInput }) => orderApi.createRefund(orderNumber, body),
      onSuccess: refresh,
    }),
    decide: useMutation({
      mutationFn: ({ id, approve, note }: { id: number; approve: boolean; note?: string }) => orderApi.decideRefund(id, approve, note),
      onSuccess: refresh,
    }),
    paid: useMutation({
      mutationFn: ({ id, paidReference }: { id: number; paidReference: string }) => orderApi.confirmRefundPaid(id, paidReference),
      onSuccess: refresh,
    }),
  };
}

// ─── Mã giảm giá (Admin) ───────────────────────────────────────────────────

export function usePromoCodes(page: number, pageSize: number) {
  return useQuery({
    queryKey: orderKeys.promoList(page, pageSize),
    queryFn: ({ signal }) => orderApi.promoList(page, pageSize, { signal }),
    placeholderData: keepPreviousData,
  });
}

export function usePromoCodeMutations() {
  const queryClient = useQueryClient();
  const invalidate = () => queryClient.invalidateQueries({ queryKey: [...orderKeys.all, "promo"] });
  return {
    create: useMutation({ mutationFn: (body: PromoCodeInput) => orderApi.promoCreate(body), onSuccess: invalidate }),
    remove: useMutation({ mutationFn: (id: number) => orderApi.promoDelete(id), onSuccess: invalidate }),
  };
}
