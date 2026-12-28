import apiClient from "../..";
import { API } from "../../endpoints";
import type { OperationResult } from "@soldcars/shared/services/types/common.types";
import type { ApiRequestOptions } from "../../requestOptions";
import { withSignal } from "../../requestOptions";
import type { CartItem } from "@soldcars/shared/stores/cartStore";

export interface OrderLineCar {
  carID: number;
  discountAmount?: number;
}

export interface OrderLineAccessory {
  accessoryID: number;
  quantity: number;
}

export interface OrderCartPayload {
  cars: OrderLineCar[];
  accessories: OrderLineAccessory[];
}

export interface CreateOrderInput extends OrderCartPayload {
  /** PascalCase — đúng với backend enum */
  orderType: "Car" | "Accessory" | "Mixed";
  paymentMethod: string;
  isInstallment: boolean;
  installmentMonths?: number | null;
  downPayment?: number | null;
  deliveryAddress?: string | null;
  notes?: string | null;
  promoCode?: string | null;
  previewToken: string;
}

export interface OrderPreviewInput extends OrderCartPayload {
  promoCode?: string | null;
}

export interface OrderPreviewResult extends OrderCartPayload {
  previewToken: string;
  expiresAt?: string;
  subTotal: number;
  taxRate?: number;
  taxAmount: number;
  discountAmount?: number;
  totalAmount: number;
}

export interface OrderCarDetail {
  carID: number;
  carName: string;
  carBrand: string;
  carModel: string;
  carVIN: string;
  unitPrice: number;
  discountAmount: number;
  totalPrice: number;
  carImagePath?: string | null;
}

export interface OrderAccessoryDetail {
  accessoryID: number;
  accessoryName: string;
  accessoryCode: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  accessoryImagePath?: string | null;
}

export interface OrderViewModel {
  orderID: number;
  orderNumber: string;
  orderType: string;
  orderStatus: string;
  subTotal: number;
  taxRate?: number;
  taxAmount?: number;
  discountAmount?: number;
  totalAmount: number;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  paymentDate?: string | null;
  paymentReference?: string | null;
  isInstallment?: boolean;
  installmentMonths?: number | null;
  monthlyPayment?: number | null;
  downPayment?: number | null;
  customerName?: string | null;
  customerPhone?: string | null;
  customerEmail?: string | null;
  deliveryAddress?: string | null;
  notes?: string | null;
  createdDate?: string;
  updatedDate?: string;
  /** Vòng đời đơn có xe (null với đơn chỉ có phụ kiện hoặc chưa tới bước đó). */
  approvedAt?: string | null;
  viewingAt?: string | null;
  viewingLocationID?: number | null;
  viewedAt?: string | null;
  /** Tiền cọc tối thiểu tính lúc duyệt: 10% giá xe, ≥ 50 triệu, ≤ giá xe. */
  depositRequired?: number | null;
  holdExpiresAt?: string | null;
  holdExtensions?: number;
  /** Phiên bản điều khoản hoàn cọc khách đã đồng ý; null = chưa đồng ý (QĐ-44). */
  depositTermsVersion?: number | null;
  depositTermsAcceptedAt?: string | null;
  cars: OrderCarDetail[];
  accessories: OrderAccessoryDetail[];
}

export interface OrderListResult {
  data: OrderViewModel[];
  totalCount: number;
  page?: number;
  pageSize?: number;
}

export interface PaymentInfoViewModel {
  qrImageUrl?: string | null;
  transferContent?: string | null;
  bankAccount?: string | null;
  bankName?: string | null;
  amount?: number;
  orderNumber?: string;
  expiredAt?: string | null;
  signature?: string | null;
}

export interface CreateOrderResult {
  order: OrderViewModel;
  payment?: PaymentInfoViewModel | null;
}

export type PaymentStatus = "Pending" | "PartialPaid" | "Paid" | "Failed" | "Refunded";

export interface PaymentRecord {
  paymentMethod: "BANK_TRANSFER" | "CASH" | "MIXED";
  amount: number;
  paymentDate: string;
  paymentReference: string | null;
}

export interface CheckPaymentResult {
  paymentStatus: PaymentStatus;
  orderStatus: string;
  totalPaid: number;
  remaining: number;
  orderTotal?: number;
  newTransactions?: number;
  payments?: PaymentRecord[];
}

/** Response nguyên bản từ check-payment (giữ success/errorCode để phân nhánh UI) */
export interface CheckPaymentApiResponse {
  success: boolean;
  errorCode?: string;
  message?: string;
  data?: CheckPaymentResult;
}

export interface RecordCashInput {
  amount: number;
  receiptNumber?: string;
  notes?: string;
}

export interface RecordCashResult {
  paymentStatus: PaymentStatus;
  totalPaid: number;
  remaining: number;
  orderTotal: number;
}

function unwrap<T>(payload: T | OperationResult<T>): T {
  return payload && typeof payload === "object" && "success" in payload && "data" in payload
    ? ((payload as OperationResult<T>).data as T)
    : (payload as T);
}

export function createOrderInputFromCart(
  items: CartItem[],
  input: Pick<CreateOrderInput,
    "paymentMethod" | "deliveryAddress" | "notes" | "promoCode" | "previewToken" |
    "isInstallment" | "installmentMonths" | "downPayment">
): CreateOrderInput {
  const payload = createOrderPreviewInputFromCart(items);
  const orderType = resolveOrderType(payload);

  return {
    ...payload,
    orderType,
    paymentMethod: input.paymentMethod,
    isInstallment: input.isInstallment ?? false,
    installmentMonths: input.isInstallment ? (input.installmentMonths ?? null) : null,
    downPayment: input.isInstallment ? (input.downPayment ?? null) : null,
    deliveryAddress: input.deliveryAddress,
    notes: input.notes,
    promoCode: input.promoCode?.trim() || null,
    previewToken: input.previewToken,
  };
}

export function createOrderPreviewInputFromCart(items: CartItem[]): OrderPreviewInput {
  const cars = items
    .filter((item) => item.type === "car")
    .map((item) => ({ carID: item.id }));
  const accessories = items
    .filter((item) => item.type === "accessory")
    .map((item) => ({ accessoryID: item.id, quantity: item.quantity }));

  return { cars, accessories };
}

export function resolveOrderType(payload: OrderCartPayload): CreateOrderInput["orderType"] {
  const { cars, accessories } = payload;
  return cars.length && accessories.length ? "Mixed" : cars.length ? "Car" : "Accessory";
}

export interface AdminOrderListParams {
  page?: number;
  pageSize?: number;
  status?: string;
  keyword?: string;
  fromDate?: string;
  toDate?: string;
}

export interface ApplyPromoResult {
  code: string;
  description?: string | null;
  discountType: "Percent" | "Fixed";
  discountValue: number;
  discountAmount: number;
  finalAmount: number;
}

export interface InstallmentPlanViewModel {
  months: number;
  annualRatePercent: number;
  label: string;
  minDownPaymentPct: number;
  minDownPayment?: number | null;
  monthlyPayment?: number | null;
  totalInterest?: number | null;
  totalRepayment?: number | null;
}

/** QĐ-31: doanh thu theo ngày thanh toán (giờ VN) từ order_payments, gồm dòng hoàn âm. */
export interface RevenueDataPoint {
  label: string;
  /** Doanh thu thuần = tiền vào + hoàn (âm). */
  totalSales: number;
  grossAmount?: number;
  refundAmount?: number;
  orderCount: number;
}

export interface RevenueReport {
  fromDate?: string;
  toDate?: string;
  groupBy: string;
  /** Chi nhánh đang xem; null = tất cả chi nhánh. */
  locationId?: number | null;
  /** true khi SalesManager ở trụ sở: được chọn chi nhánh. */
  canChooseBranch?: boolean;
  totalRevenue: number;
  totalGross?: number;
  /** Tổng hoàn tiền (số âm hoặc 0). */
  totalRefunds?: number;
  totalOrders: number;
  /** Thời điểm job 05:00 chốt bảng tổng hợp gần nhất; null nếu chỉ có số hôm nay (QĐ-03). */
  closedAt?: string | null;
  data: RevenueDataPoint[];
}

/** Lý do/ghi chú cho thao tác của nhân viên trên đơn (≤ 500 ký tự). */
export interface OrderStaffActionInput {
  reason?: string;
}

export interface DepositTerms {
  version: number;
  content: string;
  effectiveFrom: string;
}

/** H1 lỗi đại lý · H2 lý do chính đáng · H3 đổi ý trong 48 giờ · H6 chuyển trùng/dư (SRS §2.4.6 C). */
export type RefundReasonCode = "H1" | "H2" | "H3" | "H6";
export type RefundStatus = "Pending" | "Approved" | "Rejected" | "Paid";

export interface RefundRequest {
  refundRequestID: number;
  orderNumber: string;
  reasonCode: RefundReasonCode;
  refundAmount: number;
  compensationAmount: number;
  reasonDetail?: string | null;
  evidencePath?: string | null;
  /** R-13: có chứng từ lưu riêng tư trên hệ thống */
  hasEvidence?: boolean;
  status: RefundStatus;
  requestedByStaffID: number;
  requestedAt: string;
  decidedByStaffID?: number | null;
  decidedAt?: string | null;
  decisionNote?: string | null;
  refundPaymentID?: number | null;
  paidAt?: string | null;
  paidReference?: string | null;
  payoutDueBy?: string | null;
}

export interface CreateRefundInput {
  reasonCode: RefundReasonCode;
  amount?: number;
  reasonDetail?: string;
  /** R-13: chỉ nhận tham chiếu do uploadRefundEvidence trả về */
  evidencePath?: string;
}

export interface RefundListParams {
  status?: RefundStatus | "";
  orderNumber?: string;
  page: number;
  pageSize: number;
}

export interface InstallmentPeriod {
  periodNumber: number;
  dueDate: string;
  principalAmount: number;
  interestAmount: number;
  totalAmount: number;
  paidAmount: number;
  paidDate?: string | null;
  status: string;
}

export interface InstallmentSchedule {
  orderNumber: string;
  isInstallment: boolean;
  installmentMonths: number;
  monthlyPayment: number;
  downPayment: number;
  totalPrincipal: number;
  totalInterest: number;
  totalRepayment: number;
  totalPaid: number;
  remaining: number;
  periodsPaid: number;
  periodsTotal: number;
  nextDueDate?: string | null;
  isCompleted: boolean;
  periods: InstallmentPeriod[];
}

export interface PromoCode {
  promoCodeID: number;
  code: string;
  description?: string | null;
  discountType: "Percent" | "Fixed" | string;
  discountValue: number;
  minOrderAmount?: number | null;
  maxDiscountAmount?: number | null;
  usageLimit?: number | null;
  usedCount: number;
  validFrom?: string | null;
  validTo?: string | null;
  isActive: boolean;
}

export interface PromoCodeInput {
  code: string;
  description?: string;
  discountType: "Percent" | "Fixed";
  discountValue: number;
  minOrderAmount?: number | null;
  maxDiscountAmount?: number | null;
  usageLimit?: number | null;
  validFrom?: string | null;
  validTo?: string | null;
}

export interface PromoCodeListResult {
  data: PromoCode[];
  totalCount: number;
}

export const orderApi = {
  list: async (params: AdminOrderListParams, options?: ApiRequestOptions) => {
    const res = await apiClient.get<OrderListResult>(
      API.ordersPayment.orders,
      withSignal({ params }, options)
    );
    return res.data;
  },

  myOrders: async (params: Pick<AdminOrderListParams, "page" | "pageSize">, options?: ApiRequestOptions) => {
    try {
      const res = await apiClient.get<OrderListResult>(
        API.ordersPayment.myOrders,
        withSignal({ params }, options)
      );
      return res.data;
    } catch (error) {
      if ((error as { response?: { status?: number } })?.response?.status !== 404) {
        throw error;
      }

      const fallback = await apiClient.get<OrderListResult>(
        API.ordersPayment.orders,
        withSignal({ params }, options)
      );
      return fallback.data;
    }
  },

  detail: async (orderNumber: string, options?: ApiRequestOptions) => {
    const res = await apiClient.get<OrderViewModel | OperationResult<OrderViewModel>>(
      API.ordersPayment.order(orderNumber),
      withSignal({}, options)
    );
    return unwrap(res.data);
  },

  paymentInfo: async (orderNumber: string, options?: ApiRequestOptions) => {
    const res = await apiClient.get<PaymentInfoViewModel | OperationResult<PaymentInfoViewModel>>(
      API.ordersPayment.orderPaymentInfo(orderNumber),
      withSignal({}, options)
    );
    return unwrap(res.data);
  },

  preview: async (body: OrderPreviewInput) => {
    const res = await apiClient.post<OperationResult<OrderPreviewResult>>(
      API.ordersPayment.previewOrder,
      body
    );
    return unwrap(res.data);
  },

  create: async (body: CreateOrderInput) => {
    const res = await apiClient.post<OperationResult<CreateOrderResult>>(
      API.ordersPayment.createOrder,
      body
    );
    return unwrap(res.data);
  },

  /**
   * POST /orders/payment/order/{orderNumber}/check-payment — đối soát thủ công với SePay.
   * suppressErrorHandling=true để interceptor không reject khi success=false (PartialPayment, NotFound).
   * Caller tự phân nhánh dựa trên result.success / result.errorCode.
   */
  checkPayment: async (orderNumber: string): Promise<CheckPaymentApiResponse> => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const res = await apiClient.post<CheckPaymentApiResponse>(
      API.ordersPayment.checkPayment(orderNumber),
      undefined,
      { suppressErrorHandling: true } as any
    );
    return res.data;
  },

  /** POST /orders/payment/order/{orderNumber}/cash — ghi tiền mặt (Staff/Admin/Sales) */
  recordCash: async (orderNumber: string, body: RecordCashInput) => {
    const res = await apiClient.post<OperationResult<RecordCashResult>>(
      API.ordersPayment.recordCash(orderNumber),
      body
    );
    return unwrap(res.data);
  },

  /**
   * GET /orders/payment/order/{orderNumber}/invoice-pdf
   * Admin/Staff: bất kỳ đơn nào. Customer: chỉ đơn của chính mình.
   * Trả về Blob (application/pdf).
   */
  invoicePdf: async (orderNumber: string, options?: ApiRequestOptions): Promise<Blob> => {
    const res = await apiClient.get<ArrayBuffer>(
      API.ordersPayment.invoicePdf(orderNumber),
      withSignal({ responseType: "arraybuffer" }, options)
    );
    return new Blob([res.data], { type: "application/pdf" });
  },

  /** POST /orders/payment/order/{orderNumber}/send-invoice — Admin,Staff gửi lại hóa đơn */
  sendInvoice: async (orderNumber: string, options?: ApiRequestOptions) => {
    const res = await apiClient.post<OperationResult | void>(
      API.ordersPayment.sendInvoice(orderNumber),
      undefined,
      withSignal({}, options)
    );
    return res.data;
  },

  /** PATCH /orders/payment/order/{orderNumber}/status — Admin,SuperAdmin,Staff */
  updateStatus: async (
    orderNumber: string,
    body: { status: string; notes?: string }
  ) => {
    const res = await apiClient.patch<OperationResult>(
      API.ordersPayment.orderStatus(orderNumber),
      body
    );
    return res.data;
  },

  /** POST /orders/payment/order/{orderNumber}/cancel — Customer (Pending + unpaid only) */
  cancelOrder: async (orderNumber: string, reason?: string) => {
    // QĐ-15: lý do khách nêu (không bắt buộc) được ghi vào lịch sử đơn và việc chăm sóc
    const res = await apiClient.post<OperationResult>(
      API.ordersPayment.cancelOrder(orderNumber),
      reason?.trim() ? { reason: reason.trim() } : {}
    );
    return res.data;
  },

  /** POST /orders/payment/promo/apply — validate mã + tính discount */
  applyPromo: async (code: string, orderTotal: number) => {
    const res = await apiClient.post<OperationResult<ApplyPromoResult>>(
      API.ordersPayment.promoApply,
      { code, orderTotal }
    );
    return unwrap(res.data);
  },

  /** GET /orders/payment/installment-plans?carPrice=X&downPayment=Y — Public */
  installmentPlans: async (carPrice?: number, downPayment?: number) => {
    const res = await apiClient.get<OperationResult<InstallmentPlanViewModel[]>>(
      API.ordersPayment.installmentPlans,
      { params: { carPrice, downPayment } }
    );
    return unwrap(res.data) ?? [];
  },

  /** GET /orders/payment/revenue-report — chỉ SalesManager; trưởng chi nhánh bị khoá về chi nhánh mình */
  revenue: async (
    params: { fromDate?: string; toDate?: string; groupBy?: string; locationId?: number },
    options?: ApiRequestOptions
  ) => {
    const res = await apiClient.get<RevenueReport | OperationResult<RevenueReport>>(
      API.ordersPayment.revenueReport,
      withSignal({ params }, options)
    );
    return unwrap(res.data) as RevenueReport;
  },

  // ─── Vòng đời đơn có xe ─────────────────────────────────────────────────
  approve: async (orderNumber: string, body: OrderStaffActionInput = {}) => {
    const res = await apiClient.post<OperationResult>(API.ordersPayment.approve(orderNumber), body);
    return res.data;
  },

  reject: async (orderNumber: string, body: OrderStaffActionInput) => {
    const res = await apiClient.post<OperationResult>(API.ordersPayment.reject(orderNumber), body);
    return res.data;
  },

  markViewed: async (orderNumber: string, body: OrderStaffActionInput = {}) => {
    const res = await apiClient.post<OperationResult>(API.ordersPayment.viewed(orderNumber), body);
    return res.data;
  },

  extendHold: async (orderNumber: string, body: OrderStaffActionInput) => {
    const res = await apiClient.post<OperationResult>(API.ordersPayment.extendHold(orderNumber), body);
    return res.data;
  },

  /** Khách chọn lịch xem xe. startAt: giờ địa phương dạng "YYYY-MM-DDTHH:mm:00" (backend không đổi múi giờ). */
  scheduleViewing: async (orderNumber: string, startAt: string) => {
    const res = await apiClient.post<OperationResult>(API.ordersPayment.viewing(orderNumber), { startAt });
    return res.data;
  },

  installments: async (orderNumber: string, options?: ApiRequestOptions) => {
    const res = await apiClient.get<OperationResult<InstallmentSchedule>>(
      API.ordersPayment.installments(orderNumber),
      withSignal({}, options)
    );
    return unwrap(res.data) as InstallmentSchedule;
  },

  // ─── Điều khoản cọc + hoàn cọc ──────────────────────────────────────────
  depositTerms: async (options?: ApiRequestOptions) => {
    const res = await apiClient.get<OperationResult<DepositTerms>>(API.ordersPayment.depositTerms, withSignal({}, options));
    return unwrap(res.data) as DepositTerms;
  },

  acceptDepositTerms: async (orderNumber: string, version: number) => {
    const res = await apiClient.post<OperationResult>(API.ordersPayment.acceptDepositTerms(orderNumber), { version });
    return res.data;
  },

  refunds: async (params: RefundListParams, options?: ApiRequestOptions) => {
    const res = await apiClient.get<{ data: RefundRequest[]; totalCount: number }>(
      API.ordersPayment.refunds,
      withSignal({ params: { ...params, status: params.status || undefined, orderNumber: params.orderNumber || undefined } }, options)
    );
    return res.data;
  },

  createRefund: async (orderNumber: string, body: CreateRefundInput) => {
    const res = await apiClient.post<OperationResult<RefundRequest>>(API.ordersPayment.createRefund(orderNumber), body);
    return res.data;
  },

  /** R-13: tải chứng từ (PDF/ảnh ≤ 20 MB), lưu riêng tư; trả tham chiếu để gắn vào yêu cầu hoàn. */
  uploadRefundEvidence: async (file: File) => {
    const form = new FormData();
    form.append("file", file);
    const res = await apiClient.post<OperationResult<{ evidenceRef: string }>>(API.ordersPayment.refundEvidenceUpload, form);
    return res.data.data!.evidenceRef;
  },

  /** R-13: URL ký có hạn 15 phút để xem chứng từ. */
  refundEvidenceUrl: async (id: number) => {
    const res = await apiClient.get<OperationResult<{ url: string; expiresInMinutes: number }>>(API.ordersPayment.refundEvidence(id));
    return res.data.data!.url;
  },

  decideRefund: async (id: number, approve: boolean, note?: string) => {
    const res = await apiClient.post<OperationResult<RefundRequest>>(API.ordersPayment.decideRefund(id), { approve, note });
    return res.data;
  },

  confirmRefundPaid: async (id: number, paidReference: string) => {
    const res = await apiClient.post<OperationResult<RefundRequest>>(API.ordersPayment.refundPaid(id), { paidReference });
    return res.data;
  },

  payInstallment: async (orderNumber: string, body: RecordCashInput) => {
    const res = await apiClient.post<OperationResult>(API.ordersPayment.payInstallment(orderNumber), body);
    return res.data;
  },

  // ─── Mã giảm giá (Admin) ────────────────────────────────────────────────
  promoList: async (page: number, pageSize: number, options?: ApiRequestOptions) => {
    const res = await apiClient.get<PromoCodeListResult>(
      API.ordersPayment.promo,
      withSignal({ params: { page, pageSize } }, options)
    );
    return res.data;
  },

  promoCreate: async (body: PromoCodeInput) => {
    const res = await apiClient.post<OperationResult<PromoCode>>(API.ordersPayment.promo, body);
    return res.data;
  },

  promoDelete: async (id: number) => {
    const res = await apiClient.delete<OperationResult>(API.ordersPayment.promoItem(id));
    return res.data;
  },
};
