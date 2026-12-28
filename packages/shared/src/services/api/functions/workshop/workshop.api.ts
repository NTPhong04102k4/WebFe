import apiClient from "../..";
import { API } from "../../endpoints";
import type { ApiRequestOptions } from "../../requestOptions";
import { withSignal } from "../../requestOptions";
import type { OperationResult } from "@soldcars/shared/services/types/common.types";

import type {
  AppointmentCheckInRequest,
  AppointmentCheckInResult,
  AppointmentListResult,
  AppointmentQueryRequest,
  AppointmentRequest,
  AppointmentCancelRequest,
  AppointmentStatusRequest,
  AppointmentViewModel,
  AssignTechnicianRequest,
  CustomerVehicleListResult,
  CustomerVehicleRequest,
  CustomerVehicleUpdateMileageRequest,
  CustomerVehicleViewModel,
  VehicleHistory,
  VehicleOwnerTransferRequest,
  MaintenanceHistoryViewModel,
  WorkOrderFeedbackRequest,
  WorkOrderListResult,
  WorkOrderPartItemRequest,
  WorkOrderPaymentInfoViewModel,
  WorkOrderPaymentRequest,
  WorkOrderDeliveryRequest,
  WorkOrderQueryRequest,
  WorkOrderRequest,
  WorkOrderServiceItemRequest,
  WorkOrderStatusRequest,
  WorkOrderViewModel,
  WorkshopOperationResult,
} from "./workshop.types";
import { postIdempotent } from "../../idempotency";   // QĐ-05 C1: POST xưởng gửi kèm Idempotency-Key

function unwrap<T>(payload: T | OperationResult<T>): T {
  return payload && typeof payload === "object" && "success" in payload && "data" in payload
    ? ((payload as OperationResult<T>).data as T)
    : (payload as T);
}

export const workshopApi = {
  // —— Customer vehicles ——
  listCustomerVehicles: async (
    params: {
      page?: number;
      pageSize?: number;
      userId?: string;
    },
    options?: ApiRequestOptions
  ) => {
    const res = await apiClient.get<CustomerVehicleListResult>(
      API.workshop.customerVehicles,
      withSignal({ params }, options)
    );
    return res.data;
  },

  getCustomerVehicle: async (id: number, options?: ApiRequestOptions) => {
    const res = await apiClient.get<CustomerVehicleViewModel>(
      API.workshop.customerVehicle(id),
      withSignal({}, options)
    );
    return res.data;
  },

  getMaintenanceHistory: async (id: number, options?: ApiRequestOptions) => {
    const res = await apiClient.get<MaintenanceHistoryViewModel[]>(
      API.workshop.customerVehicleHistory(id),
      withSignal({}, options)
    );
    return res.data;
  },

  createCustomerVehicle: async (body: CustomerVehicleRequest) => {
    const res = await postIdempotent<WorkshopOperationResult<number>>(
      API.workshop.customerVehicles,
      body
    );
    return res.data;
  },

  updateCustomerVehicle: async (id: number, body: CustomerVehicleRequest) => {
    const res = await apiClient.put<WorkshopOperationResult>(
      API.workshop.customerVehicle(id),
      body
    );
    return res.data;
  },

  patchVehicleMileage: async (
    id: number,
    body: CustomerVehicleUpdateMileageRequest
  ) => {
    const res = await apiClient.patch<WorkshopOperationResult>(
      API.workshop.customerVehicleMileage(id),
      body
    );
    return res.data;
  },

  deleteCustomerVehicle: async (id: number) => {
    const res = await apiClient.delete<WorkshopOperationResult>(
      API.workshop.customerVehicle(id)
    );
    return res.data;
  },

  /** QĐ-09: lịch sử xe theo VIN. Chủ xe: chủ trước ẩn danh, không giá; nhân viên: đủ. */
  getVehicleHistory: async (id: number, options?: ApiRequestOptions) => {
    const res = await apiClient.get<WorkshopOperationResult<VehicleHistory>>(
      API.workshop.customerVehicleVinHistory(id),
      withSignal({}, options)
    );
    return res.data.data as VehicleHistory;
  },

  /** E-36: đóng lần sở hữu cũ, mở lần sở hữu mới cho chủ mới. Trả id xe của chủ mới. */
  transferVehicleOwner: async (body: VehicleOwnerTransferRequest) => {
    const res = await postIdempotent<WorkshopOperationResult<number>>(
      API.workshop.customerVehicleTransferOwner,
      body
    );
    return res.data;
  },

  // —— Appointments ——
  listAppointments: async (
    params: AppointmentQueryRequest,
    options?: ApiRequestOptions
  ) => {
    const res = await apiClient.get<AppointmentListResult>(
      API.workshop.appointments,
      withSignal({ params }, options)
    );
    return res.data;
  },

  getAppointment: async (id: number, options?: ApiRequestOptions) => {
    const res = await apiClient.get<AppointmentViewModel>(
      API.workshop.appointment(id),
      withSignal({}, options)
    );
    return res.data;
  },

  createAppointment: async (body: AppointmentRequest) => {
    const res = await postIdempotent<
      WorkshopOperationResult<{ appointmentID: number; appointmentNumber: string }>
    >(
      API.workshop.appointments,
      body
    );
    return res.data;
  },

  confirmAppointment: async (id: number) => {
    const res = await apiClient.put<WorkshopOperationResult>(
      API.workshop.appointmentConfirm(id),
      {}
    );
    return res.data;
  },

  cancelAppointment: async (id: number, body?: AppointmentCancelRequest) => {
    const res = await apiClient.put<WorkshopOperationResult>(
      API.workshop.appointmentCancel(id),
      body ?? {}
    );
    return res.data;
  },

  patchAppointmentStatus: async (
    id: number,
    body: AppointmentStatusRequest
  ) => {
    const res = await apiClient.patch<WorkshopOperationResult>(
      API.workshop.appointmentStatus(id),
      body
    );
    return res.data;
  },

  /**
   * POST /workshop/appointments/{id}/check-in
   * Tạo WorkOrder 1 bước từ Appointment — backend tự lấy vehicleId, locationId, copy services.
   */
  checkInAppointment: async (id: number, body: AppointmentCheckInRequest) => {
    const res = await postIdempotent<WorkshopOperationResult<AppointmentCheckInResult>>(
      API.workshop.appointmentCheckIn(id),
      body
    );
    return unwrap(res.data) as AppointmentCheckInResult;
  },

  sendAppointmentReminder: async (id: number) => {
    const res = await postIdempotent<WorkshopOperationResult>(
      API.workshop.appointmentReminder(id),
      {}
    );
    return res.data;
  },

  // —— Work orders ——
  listWorkOrders: async (
    params: WorkOrderQueryRequest,
    options?: ApiRequestOptions
  ) => {
    const res = await apiClient.get<WorkOrderListResult>(
      API.workshop.workOrders,
      withSignal({ params }, options)
    );
    return res.data;
  },

  getWorkOrder: async (id: number, options?: ApiRequestOptions) => {
    const res = await apiClient.get<WorkOrderViewModel | OperationResult<WorkOrderViewModel>>(
      API.workshop.workOrder(id),
      withSignal({}, options)
    );
    return unwrap(res.data);
  },

  createWorkOrder: async (body: WorkOrderRequest) => {
    const res = await postIdempotent<
      WorkshopOperationResult<{ workOrderID: number; workOrderNumber: string }>
    >(
      API.workshop.workOrders,
      body
    );
    return res.data;
  },

  patchWorkOrderStatus: async (id: number, body: WorkOrderStatusRequest) => {
    const res = await apiClient.patch<WorkshopOperationResult>(
      API.workshop.workOrderStatus(id),
      body
    );
    return res.data;
  },

  assignTechnician: async (id: number, body: AssignTechnicianRequest) => {
    const res = await apiClient.patch<WorkshopOperationResult>(
      API.workshop.workOrderAssignTechnician(id),
      body
    );
    return res.data;
  },

  addWorkOrderService: async (
    id: number,
    body: WorkOrderServiceItemRequest
  ) => {
    const res = await postIdempotent<WorkshopOperationResult>(
      API.workshop.workOrderServices(id),
      body
    );
    return res.data;
  },

  deleteWorkOrderService: async (
    workOrderId: number,
    workOrderServiceId: number
  ) => {
    const res = await apiClient.delete<WorkshopOperationResult>(
      API.workshop.workOrderServiceItem(workOrderId, workOrderServiceId)
    );
    return res.data;
  },

  addWorkOrderPart: async (id: number, body: WorkOrderPartItemRequest) => {
    const res = await postIdempotent<WorkshopOperationResult>(
      API.workshop.workOrderParts(id),
      body
    );
    return res.data;
  },

  deleteWorkOrderPart: async (
    workOrderId: number,
    workOrderPartId: number
  ) => {
    const res = await apiClient.delete<WorkshopOperationResult>(
      API.workshop.workOrderPartItem(workOrderId, workOrderPartId)
    );
    return res.data;
  },

  payWorkOrder: async (id: number, body: WorkOrderPaymentRequest) => {
    const res = await postIdempotent<WorkshopOperationResult>(
      API.workshop.workOrderPay(id),
      body
    );
    return res.data;
  },

  deliverWorkOrder: async (id: number, body: WorkOrderDeliveryRequest) => {
    const res = await postIdempotent<WorkshopOperationResult>(
      API.workshop.workOrderDeliver(id),
      body
    );
    return res.data;
  },

  confirmDelivery: async (id: number) => {
    const res = await postIdempotent<WorkshopOperationResult>(
      API.workshop.workOrderConfirmDelivery(id),
      undefined
    );
    return res.data;
  },

  getWorkOrderPaymentInfo: async (id: number, options?: ApiRequestOptions) => {
    const res = await apiClient.get<WorkOrderPaymentInfoViewModel | OperationResult<WorkOrderPaymentInfoViewModel>>(
      API.workshop.workOrderPaymentInfo(id),
      withSignal({}, options)
    );
    return unwrap(res.data);
  },

  submitWorkOrderFeedback: async (
    id: number,
    body: WorkOrderFeedbackRequest
  ) => {
    const res = await postIdempotent<WorkshopOperationResult>(
      API.workshop.workOrderFeedback(id),
      body
    );
    return res.data;
  },

  /** GET /workshop/appointments/schedule-timeline — Staff+ */
  getScheduleTimeline: async (
    params: { date: string; locationId?: number },
    options?: ApiRequestOptions
  ) => {
    const res = await apiClient.get<unknown>(
      API.workshop.scheduleTimeline,
      withSignal({ params }, options)
    );
    return res.data;
  },

  /** GET /workshop/work-orders/maintenance-history — Authorized */
  getWorkOrderMaintenanceHistory: async (
    params: { vehicleId: number; page?: number; pageSize?: number },
    options?: ApiRequestOptions
  ) => {
    const res = await apiClient.get<{
      data: MaintenanceHistoryViewModel[];
      totalCount: number;
    }>(
      API.workshop.workOrderMaintenanceHistory,
      withSignal({ params }, options)
    );
    return res.data;
  },
};
