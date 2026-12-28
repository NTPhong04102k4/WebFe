/**
 * Single source of truth for HTTP paths — aligned with docs/api/frontend-api-reference.md
 * (no global `api/` prefix).
 */
export const API = {
  auth: {
    login: "/auth/login",
    register: "/auth/register",
    verifyOtp: "/auth/verify-otp",
    resendOtp: "/auth/resend-otp",
    logout: "/auth/logout",
    refreshToken: "/auth/refresh-token",
    googleLogin: "/auth/login/google",
    googleCallback: "/auth/callback/google",
    facebookLogin: "/auth/login/facebook",
    facebookCallback: "/auth/callback/facebook",
    adminLogin: "/auth/admin/login",
    adminStaffCreate: "/auth/admin/staff/create",
    adminStaff: "/auth/admin/staff",
    adminStaffDetail: (staffId: string | number) =>
      `/auth/admin/staff/${staffId}`,
    adminStaffPassword: (staffId: string | number) =>
      `/auth/admin/staff/${staffId}/password`,
    adminStaffStatus: (staffId: string | number) =>
      `/auth/admin/staff/${staffId}/status`,
    superAdminRecoverPassword: "/auth/admin/superadmin/recover-password",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
  },
  user: {
    // "/user/detail" khong phai endpoint that: no khop nham route catch-all
    // GET /user/{gmailOrUserName} nen di tim user ten "detail" (tra 401, khong phai 404).
    detail: (gmailOrUserName: string) =>
      `/user/${encodeURIComponent(gmailOrUserName)}`,
    updateProfile: "/user/profile",
    changePassword: "/user/changepassword",
    sendGmailMessage: "/user/send-gmail-message",
    filesUpload: "/user/files/upload",
    /** PATCH /user/admin/users/{userId}/lock — Admin,SuperAdmin: khoá/mở khoá khách (thu hồi phiên ngay) */
    lock: (userId: string) => `/user/admin/users/${encodeURIComponent(userId)}/lock`,
  },
  ordersPayment: {
    /** GET /orders/payment/orders — Admin,SuperAdmin,Staff */
    orders: "/orders/payment/orders",
    myOrders: "/orders/payment/my-orders",
    /** GET /orders/payment/order/{orderNumber} — Authorized */
    order: (orderNumber: string) => `/orders/payment/order/${orderNumber}`,
    /** GET /orders/payment/order/{orderNumber}/payment-info — Authorized */
    orderPaymentInfo: (orderNumber: string) =>
      `/orders/payment/order/${orderNumber}/payment-info`,
    /** POST /orders/payment/preview — Customer */
    previewOrder: "/orders/payment/preview",
    /** POST /orders/payment/order — Customer */
    createOrder: "/orders/payment/order",
    /** POST /orders/payment/order/{orderNumber}/check-payment — đối soát online */
    checkPayment: (orderNumber: string) =>
      `/orders/payment/order/${orderNumber}/check-payment`,
    /** POST /orders/payment/order/{orderNumber}/cash — ghi tiền mặt (Staff/Admin/Sales) */
    recordCash: (orderNumber: string) =>
      `/orders/payment/order/${orderNumber}/cash`,
    /** POST /orders/payment/sepay-ipn — AllowAnonymous */
    sepayIpn: "/orders/payment/sepay-ipn",
    /** PATCH /orders/payment/order/{id}/status — Admin,SuperAdmin,Staff */
    /**
     * GET /orders/payment/revenue-report — Admin,SuperAdmin
     * params: fromDate?, toDate?, groupBy? (Day|Month|Category)
     */
    revenueReport: "/orders/payment/revenue-report",
    /** POST /orders/payment/order/{orderNumber}/send-invoice — Admin,Staff */
    sendInvoice: (orderNumber: string) =>
      `/orders/payment/order/${orderNumber}/send-invoice`,
    /** GET /orders/payment/order/{orderNumber}/invoice-pdf — Admin,Staff,Customer(own) */
    invoicePdf: (orderNumber: string) =>
      `/orders/payment/order/${orderNumber}/invoice-pdf`,
    /**
     * PATCH /orders/payment/order/{orderNumber}/status — Admin,SuperAdmin,Staff
     * Trước đây nhận id kiểu int. Backend đã chuyển sang tra theo orderNumber
     * cho đồng bộ với 11 route còn lại của đơn hàng và không lộ ID tuần tự.
     */
    orderStatus: (orderNumber: string) =>
      `/orders/payment/order/${encodeURIComponent(orderNumber)}/status`,
    /** POST /orders/payment/order/{orderNumber}/cancel — Customer (Pending only) */
    cancelOrder: (orderNumber: string) =>
      `/orders/payment/order/${orderNumber}/cancel`,
    /** QĐ-15/33: chăm sóc khách tự huỷ đơn xe — Sales, SalesManager */
    cancelFollowups: "/orders/cancel-followups",
    cancelFollowupClaim: (orderNumber: string) =>
      `/orders/cancel-followups/${encodeURIComponent(orderNumber)}/claim`,
    cancelFollowupCalls: (orderNumber: string) =>
      `/orders/cancel-followups/${encodeURIComponent(orderNumber)}/calls`,
    /** GET /orders/payment/installment-plans — Public */
    installmentPlans: "/orders/payment/installment-plans",
    /** POST /orders/payment/promo/apply — Public */
    promoApply: "/orders/payment/promo/apply",
    /** GET|POST /orders/payment/promo — Admin,SuperAdmin */
    promo: "/orders/payment/promo",
    /** DELETE /orders/payment/promo/{id} — Admin,SuperAdmin */
    promoItem: (id: number) => `/orders/payment/promo/${id}`,

    // ─── Vòng đời đơn có xe: Pending → Approved → Viewed → Deposited → Confirmed ───
    /** POST — Sales,SalesManager: duyệt đơn (không duyệt đơn của chính mình) */
    approve: (orderNumber: string) => `/orders/payment/order/${encodeURIComponent(orderNumber)}/approve`,
    /** POST — Sales,SalesManager: từ chối đơn chưa có tiền (bắt buộc lý do) */
    reject: (orderNumber: string) => `/orders/payment/order/${encodeURIComponent(orderNumber)}/reject`,
    /** POST — Sales,SalesManager: xác nhận khách đã xem/lái thử xe */
    viewed: (orderNumber: string) => `/orders/payment/order/${encodeURIComponent(orderNumber)}/viewed`,
    /** POST — Sales,SalesManager: gia hạn giữ xe 7 ngày làm việc (tối đa 2 lần, bắt buộc lý do) */
    extendHold: (orderNumber: string) => `/orders/payment/order/${encodeURIComponent(orderNumber)}/hold/extend`,
    /** POST — Customer: chọn lịch xem xe (đơn Approved) */
    viewing: (orderNumber: string) => `/orders/payment/order/${encodeURIComponent(orderNumber)}/viewing`,
    /** GET — đăng nhập: lịch trả góp (khách chỉ xem đơn của mình) */
    installments: (orderNumber: string) => `/orders/payment/order/${encodeURIComponent(orderNumber)}/installments`,
    /** POST — Staff,SalesManager: thu tiền kỳ trả góp (phân bổ FIFO) */
    payInstallment: (orderNumber: string) => `/orders/payment/order/${encodeURIComponent(orderNumber)}/installments/pay`,
    /** GET — công khai: điều khoản đặt cọc/hoàn cọc hiện hành (QĐ-38) */
    depositTerms: "/orders/payment/deposit-terms",
    /** POST — Customer: đồng ý điều khoản trước khi nhận QR cọc (QĐ-44) */
    acceptDepositTerms: (orderNumber: string) => `/orders/payment/order/${encodeURIComponent(orderNumber)}/deposit-terms/accept`,
    /** GET — Accountant,SalesManager: danh sách yêu cầu hoàn cọc */
    refunds: "/orders/payment/refunds",
    /** POST — Accountant: tạo yêu cầu hoàn cọc H1/H2/H3/H6 */
    createRefund: (orderNumber: string) => `/orders/payment/order/${encodeURIComponent(orderNumber)}/refunds`,
    /** POST — SalesManager: duyệt / từ chối yêu cầu hoàn */
    decideRefund: (id: number) => `/orders/payment/refunds/${id}/decision`,
    /** POST — Accountant: xác nhận đã chuyển tiền hoàn */
    refundPaid: (id: number) => `/orders/payment/refunds/${id}/paid`,
    /** R-13: tải chứng từ hoàn cọc (riêng tư) — Accountant */
    refundEvidenceUpload: "/orders/payment/refunds/evidence",
    /** R-13: URL ký 15 phút xem chứng từ — Accountant, SalesManager */
    refundEvidence: (id: number) => `/orders/payment/refunds/${id}/evidence`,
  },

  audit: {
    /** GET /admin/audit-logs — Admin,SuperAdmin: nhật ký thay đổi dữ liệu */
    logs: "/admin/audit-logs",
    /** GET /admin/audit-logs/tables — Admin,SuperAdmin */
    tables: "/admin/audit-logs/tables",
    /** GET /admin/audit-logs/activities — Admin,SuperAdmin: hoạt động người dùng */
    activities: "/admin/audit-logs/activities",
  },

  finance: {
    /** GET /finance/summary — Admin,SuperAdmin */
    summary: "/finance/summary",
    /** GET /finance/payroll-summary — Admin,SuperAdmin */
    payrollSummary: "/finance/payroll-summary",
  },

  cart: {
    /** GET /cart — Customer */
    root: "/cart",
    /** POST /cart/cars — Customer */
    cars: "/cart/cars",
    /** DELETE /cart/cars/{carId} — Customer */
    car: (carId: number) => `/cart/cars/${carId}`,
    /** POST /cart/accessories — Customer */
    accessories: "/cart/accessories",
    /** DELETE /cart/accessories/{accessoryId} — Customer */
    accessory: (accessoryId: number) => `/cart/accessories/${accessoryId}`,
    /** PATCH /cart/items — Customer */
    items: "/cart/items",
  },

  chat: {
    conversations: "/chat/conversations",
    staffConversations: "/chat/conversations/staff",
    conversation: (id: string | number) => `/chat/conversations/${id}`,
    messages: (id: string | number) => `/chat/conversations/${id}/messages`,
    /** QĐ-47: đoạn tin cũ trong kho lạnh */
    archive: (id: string | number) => `/chat/conversations/${id}/archive`,
    archiveSegment: (id: string | number, segmentId: string) => `/chat/conversations/${id}/archive/${segmentId}`,
    createMessage: "/chat/messages",
    assign: (id: string | number) => `/chat/conversations/${id}/assign`,
    close: (id: string | number) => `/chat/conversations/${id}/close`,
    read: (id: string | number) => `/chat/conversations/${id}/read`,
    respondAssign: (id: string | number) => `/chat/conversations/${id}/respond-assign`,
    pinMessage: (messageId: string | number) => `/chat/messages/${messageId}/pin`,
  },
  ai: {
    sessions: "/ai/sessions",
    sessionsSearch: "/ai/sessions/search",
    session: (id: string | number) => `/ai/sessions/${id}`,
    messages: (id: string | number) => `/ai/sessions/${id}/messages`,
    /** QĐ-47: đoạn tin cũ của phiên chatbot trong kho lạnh */
    archive: (id: string | number) => `/ai/sessions/${id}/archive`,
    archiveSegment: (id: string | number, segmentId: string) => `/ai/sessions/${id}/archive/${segmentId}`,
    rename: (id: string | number) => `/ai/sessions/${id}/rename`,
    chat: "/ai/chat",
    feedback: (id: string | number) => `/ai/messages/${id}/feedback`,
    kb: "/ai/kb",
    kbItem: (id: string | number) => `/ai/kb/${id}`,
    /** GET /ai/quota — Authorized */
    quota: "/ai/quota",
  },
  car: {
    detail: (id: string | number) => `/cars/${id}`,
    techSpecGet: (id: string | number) => `/cars/${id}/tech-spec`,
    paging: "/cars",
    statuses: "/cars/statuses",
    stats: "/cars/stats",
    /** QĐ-37: điều chuyển xe giữa cơ sở (POST) và lịch sử (GET) — nhân viên/Admin */
    transfers: (id: string | number) => `/cars/${id}/transfers`,
    // Ba hang duoi day truoc kia tro vao "/car/create", "/car/edit",
    // "/car/techSpec/DetailItem" — deu tra 404 vi backend dung prefix "/cars".
    // Chua noi vao dau nen khong tinh nang nao dang hong.
    create: "/cars", // POST
    edit: (id: string | number) => `/cars/${id}`, // PUT
    delete: (id: string | number) => `/cars/${id}`,
    techSpecCreate: (id: string | number) => `/cars/${id}/tech-spec`,
    techSpecEdit: (id: string | number) => `/cars/${id}/tech-spec`,
    inquiries: (id: string | number) => `/cars/${id}/inquiries`,
    inspection: (id: string | number) => `/cars/${id}/inspection`,
    inspectionPdf: (id: string | number) => `/cars/${id}/inspection/pdf`,
  },
  carInquiry: {
    list: "/car-inquiries",
    updateStatus: (id: string | number) => `/car-inquiries/${id}/status`,
  },
  accessory: {
    detail: (id: string | number) => `/accessories/${id}`,
    all: "/accessories",
    create: "/accessories",
    edit: (id: string | number) => `/accessories/${id}`,
    /** GET /accessories/inactive — Admin/SuperAdmin: phụ kiện đã ngừng bán */
    inactive: "/accessories/inactive",
    /** PATCH /accessories/{id}/status — Admin/SuperAdmin: khôi phục / ngừng bán */
    status: (id: string | number) => `/accessories/${id}/status`,
  },
  category: {
    all: "/categories",
    detail: (id: string | number) => `/categories/${id}`,
    create: "/categories",
    edit: (id: string | number) => `/categories/${id}`,
  },
  common: {
    brands: "/common/brands",
    brandAccessories: "/common/brand-accessories",
    // Bốn hằng dưới đây trước kia trỏ sai hoàn toàn: "/common/brand/create",
    // "/common/brand/edit", "/common/bodytype/create", "/common/bodytype/update"
    // đều trả 404 vì backend không khai báo path nào như vậy. Chúng chưa được dùng
    // ở đâu nên không có tính năng nào đang hỏng, nhưng sẽ 404 ngay khi nối vào.
    // Đã chỉnh khớp route thật của BrandController/BodyTypeController.
    brandCreate: "/common/brands", // POST
    brandEdit: (brandCode: string) =>
      `/common/brands/${encodeURIComponent(brandCode)}`, // PUT
    brandAccessoryCreate: "/common/brand-accessories",
    brandAccessoryEdit: (name: string) =>
      `/common/brand-accessories/${encodeURIComponent(name)}`,
    bodytypes: "/common/bodytypes", // GET — lưu ý: không có gạch nối
    bodytypeCreate: "/common/body-types", // POST — có gạch nối, khác GET ở trên
    bodytypeUpdate: (bodyCode: string) =>
      `/common/body-types/${encodeURIComponent(bodyCode)}`, // PUT
    location: "/common/location",
    locations: "/common/locations",
    locationsNearby: "/common/locations/nearby",
  },
  /** Lịch kỹ thuật viên theo giờ công (QĐ-14, QĐ-32). */
  schedule: {
    shifts: "/hr/schedule/shifts",
    shiftAbsent: (id: number) => `/hr/schedule/shifts/${id}/absent`,
    shiftApproveTransfer: (id: number) => `/hr/schedule/shifts/${id}/approve-transfer`,
    shiftRejectTransfer: (id: number) => `/hr/schedule/shifts/${id}/reject-transfer`,
    overtime: "/hr/schedule/overtime",
    overtimeApprove: (id: number) => `/hr/schedule/overtime/${id}/approve`,
    overtimeReject: (id: number) => `/hr/schedule/overtime/${id}/reject`,
    holidays: "/hr/schedule/holidays",
    holiday: (id: number) => `/hr/schedule/holidays/${id}`,
    appointmentReassign: (id: number) => `/workshop/appointments/${id}/reassign`,
    workOrderCarryOver: (id: number) => `/workshop/work-orders/${id}/carry-over`,
  },
  /** Chuông thông báo nhân viên (QĐ-45). */
  staffNotifications: {
    list: "/staff/notifications",
    counts: "/staff/notifications/counts",
    read: (id: number) => `/staff/notifications/${id}/read`,
    readAll: "/staff/notifications/read-all",
  },
  hr: {
    payrolls: "/hr/payrolls",
    payroll: (id: string | number) => `/hr/payrolls/${id}`,
    payrollPay: (id: string | number) => `/hr/payrolls/${id}/pay`,
    payrollRecalculate: "/hr/payrolls/recalculate",
    payrollPreview: "/hr/payrolls/preview",
    skills: {
      list: "/hr/skills",
      detail: (id: string | number) => `/hr/skills/${id}`,
    },
    technicianLevels: {
      list: "/hr/technician-levels",
      detail: (id: string | number) => `/hr/technician-levels/${id}`,
    },
    technicians: {
      list: "/hr/technicians",
      available: "/hr/technicians/available",
      me: "/hr/technicians/me",
      detail: (id: string | number) => `/hr/technicians/${id}`,
      skills: (id: string | number) => `/hr/technicians/${id}/skills`,
      performance: (id: string | number) => `/hr/technicians/${id}/performance`,
      assignSkill: (id: string | number) => `/hr/technicians/${id}/skills`,
      removeSkill: (technicianId: string | number, skillId: string | number) =>
        `/hr/technicians/${technicianId}/skills/${skillId}`,
    },
  },
  insurance: {
    companies: "/insurance/companies",
    company: (id: string | number) => `/insurance/companies/${id}`,
    packages: "/insurance/packages",
    package: (id: string | number) => `/insurance/packages/${id}`,
    packageQuote: "/insurance/packages/quote",
    policies: "/insurance/policies",
    policiesExpiring: "/insurance/policies/expiring",
    policy: (id: string | number) => `/insurance/policies/${id}`,
    policyCancel: (id: string | number) => `/insurance/policies/${id}/cancel`,
    policyPaymentLink: (id: string | number) =>
      `/insurance/policies/${id}/payment-link`,
    policyIssue: (id: string | number) => `/insurance/policies/${id}/issue`,
    policyReject: (id: string | number) => `/insurance/policies/${id}/reject`,
    policyCommissionReceived: (id: string | number) =>
      `/insurance/policies/${id}/commission-received`,
    /** GET/POST /insurance/claims — Authorized */
    claims: "/insurance/claims",
    claim: (id: string | number) => `/insurance/claims/${id}`,
    claimCancel: (id: string | number) => `/insurance/claims/${id}/cancel`,
    claimForward: (id: string | number) => `/insurance/claims/${id}/forward`,
    /** PATCH /insurance/claims/{id}/status — Admin,Staff */
    claimStatus: (id: string | number) => `/insurance/claims/${id}/status`,
  },
  workshop: {
    customerVehicles: "/workshop/customer-vehicles",
    customerVehicle: (id: string | number) =>
      `/workshop/customer-vehicles/${id}`,
    customerVehicleHistory: (id: string | number) =>
      `/workshop/customer-vehicles/${id}/maintenance-history`,
    customerVehicleMileage: (id: string | number) =>
      `/workshop/customer-vehicles/${id}/mileage`,
    /** QĐ-09: lịch sử xe theo VIN qua mọi chủ */
    customerVehicleVinHistory: (id: string | number) =>
      `/workshop/customer-vehicles/${id}/history`,
    /** E-36: nhân viên chuyển chủ sau khi kiểm giấy tờ */
    customerVehicleTransferOwner: "/workshop/customer-vehicles/transfer-owner",
    appointments: "/workshop/appointments",
    appointment: (id: string | number) => `/workshop/appointments/${id}`,
    appointmentConfirm: (id: string | number) =>
      `/workshop/appointments/${id}/confirm`,
    appointmentCancel: (id: string | number) =>
      `/workshop/appointments/${id}/cancel`,
    appointmentStatus: (id: string | number) =>
      `/workshop/appointments/${id}/status`,
    appointmentReminder: (id: string | number) =>
      `/workshop/appointments/${id}/send-reminder`,
    workOrders: "/workshop/work-orders",
    workOrder: (id: string | number) => `/workshop/work-orders/${id}`,
    /** QĐ-39: ảnh nhận xe (5 góc) và ảnh tiến độ. */
    workOrderPhotos: (id: string | number) => `/workshop/work-orders/${id}/photos`,
    workOrderStatus: (id: string | number) =>
      `/workshop/work-orders/${id}/status`,
    workOrderAssignTechnician: (id: string | number) =>
      `/workshop/work-orders/${id}/assign-technician`,
    workOrderServices: (id: string | number) =>
      `/workshop/work-orders/${id}/services`,
    workOrderParts: (id: string | number) =>
      `/workshop/work-orders/${id}/parts`,
    workOrderPay: (id: string | number) => `/workshop/work-orders/${id}/pay`,
    workOrderDeliver: (id: string | number) => `/workshop/work-orders/${id}/deliver`,
    workOrderConfirmDelivery: (id: string | number) => `/workshop/work-orders/${id}/confirm-delivery`,
    workOrderPaymentInfo: (id: string | number) =>
      `/workshop/work-orders/${id}/payment-info`,
    workOrderFeedback: (id: string | number) =>
      `/workshop/work-orders/${id}/feedback`,
    /** POST /workshop/appointments/{id}/check-in — tạo WorkOrder 1 bước từ Appointment */
    appointmentCheckIn: (id: string | number) =>
      `/workshop/appointments/${id}/check-in`,
    /** GET /workshop/appointments/schedule-timeline — Staff+ */
    scheduleTimeline: "/workshop/appointments/schedule-timeline",
    /** GET /workshop/work-orders/maintenance-history — Authorized */
    workOrderMaintenanceHistory: "/workshop/work-orders/maintenance-history",
    workOrderServiceItem: (
      workOrderId: string | number,
      workOrderServiceId: string | number,
    ) => `/workshop/work-orders/${workOrderId}/services/${workOrderServiceId}`,
    workOrderPartItem: (
      workOrderId: string | number,
      workOrderPartId: string | number,
    ) => `/workshop/work-orders/${workOrderId}/parts/${workOrderPartId}`,
  },
  serviceCatalog: {
    list: "/services",
    detail: (id: string | number) => `/services/${id}`,
    status: (id: string | number) => `/services/${id}/status`,
  },
  premium: {
    plans: "/premium-plans",
    plan: (id: string | number) => `/premium-plans/${id}`,
    mySubscription: "/premium-plans/my-subscription",
    subscribe: "/premium-plans/subscribe",
    cancel: "/premium-plans/cancel",
    renew: "/premium-plans/renew",
    /** GET /premium-plans/admin/subscriptions — Added in commit feat/manage revenue premium plans */
    adminSubscriptions: "/premium-plans/admin/subscriptions",
    /** POST /premium-plans/subscribe/activate — Customer */
    subscribeActivate: "/premium-plans/subscribe/activate",
    /** GET — lấy lại QR của PENDING sub hiện có, không tạo mới */
    subscribePendingQr: "/premium-plans/subscribe/pending-qr",
    /** POST /premium-plans/subscribe/cancel-pending — Customer */
    cancelPending: "/premium-plans/subscribe/cancel-pending",
    /** GET /premium-plans/my-subscriptions — Customer, paginated history */
    mySubscriptions: "/premium-plans/my-subscriptions",
  },

  review: {
    carList: (carId: string | number) => `/reviews/cars/${carId}`,
    carStats: (carId: string | number) => `/reviews/cars/${carId}/stats`,
    carDetail: (id: string | number) => `/reviews/cars/detail/${id}`,
    carCreate: "/reviews/cars",
    carMy: "/reviews/cars/my",
    carUpdate: (id: string | number) => `/reviews/cars/${id}`,
    car: (id: string | number) => `/reviews/cars/${id}`,
    carHelpful: (id: string | number) => `/reviews/cars/${id}/helpful`,
    carReport: (id: string | number) => `/reviews/cars/${id}/report`,
    serviceByTechnician: (technicianId: string | number) =>
      `/reviews/services/technician/${technicianId}`,
    serviceTechnicianStats: (technicianId: string | number) =>
      `/reviews/services/technician/${technicianId}/stats`,
    serviceByLocation: (locationId: string | number) =>
      `/reviews/services/location/${locationId}`,
    serviceLocationStats: (locationId: string | number) =>
      `/reviews/services/location/${locationId}/stats`,
    serviceWorkOrder: (workOrderId: string | number) =>
      `/reviews/services/work-order/${workOrderId}`,
    service: (id: string | number) => `/reviews/services/${id}`,
    serviceDetail: (id: string | number) => `/reviews/services/detail/${id}`,
    serviceCreate: "/reviews/services",
    serviceMy: "/reviews/services/my",
    serviceRespond: (id: string | number) => `/reviews/services/${id}/respond`,
    // "/reviews/admin/pending" cũ trả 404 — backend không có path đó.
    // Nay GET /reviews/admin nhận query ?status=; bỏ trống là lấy mọi trạng thái.
    adminAll: "/reviews/admin",
    adminPending: "/reviews/admin", // dùng kèm params: { status: "Pending" }
    adminModerate: (id: string | number) => `/reviews/admin/${id}/moderate`,
  },
  broadcast: {
    list: "/admin/broadcasts",
    detail: (id: string | number) => `/admin/broadcasts/${id}`,
    send: (id: string | number) => `/admin/broadcasts/${id}/send`,
  },
  loyalty: {
    /** GET /loyalty/me — Customer */
    me: "/loyalty/me",
  },
} as const;

export type ApiEndpoints = typeof API;
