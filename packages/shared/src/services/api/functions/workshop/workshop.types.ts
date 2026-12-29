import type { PagedResult } from "../hr/hr.types";
import type { OperationResult } from "@soldcars/shared/services/types/common.types";

export type {
  PagedResult,
} from "../hr/hr.types";

// ── Status literal types ──────────────────────────────────────────────────────

export type AppointmentStatus =
  | "Pending"
  /** QĐ-14: thợ vắng, chờ Quản lý xưởng phân lại. */
  | "NeedsReassign"
  | "Scheduled"
  | "Confirmed"
  | "In-Progress"
  | "Completed"
  | "Cancelled"
  | "NoShow";

export type WorkOrderStatus =
  | "Open"
  | "InProgress"
  | "WaitingParts"
  | "QualityCheck"
  | "Completed"
  | "AwaitingHandover"
  | "Delivered"
  | "Cancelled";

export interface CustomerVehicleRequest extends OdometerOverrideFields {
  userID: string | number;
  carID?: number | null;
  vin: string;
  licensePlate?: string | null;
  brandID: number;
  modelName: string;
  modelYear: number;
  color?: string | null;
  currentMileage: number;
  lastServiceDate?: string | null;
  nextServiceDate?: string | null;
  nextServiceMileage?: number | null;
  isActive: boolean;
}

/**
 * QĐ-09 (E-35): ODO thấp hơn số lớn nhất đã ghi của VIN chỉ được nhận khi Quản lý xưởng/Admin
 * chọn một trong 4 lý do và ghi chú. Server trả ErrorCode "OdometerBelowMax" (422) khi thiếu.
 */
export type OdometerOverrideReason = "GaugeReplaced" | "ControllerReset" | "EntryError" | "Other";

export interface OdometerOverrideFields {
  odometerOverrideReason?: OdometerOverrideReason | null;
  odometerOverrideNote?: string | null;
}

export interface CustomerVehicleUpdateMileageRequest extends OdometerOverrideFields {
  currentMileage: number;
}

export type OwnershipSource = "NewSale" | "UsedSale" | "CustomerBrought";

export interface VehicleOwnerTransferRequest extends OdometerOverrideFields {
  vin: string;
  newOwnerUserID: string;
  currentMileage: number;
  licensePlate?: string | null;
}

export interface VehicleOwnershipEntry {
  sequence: number;
  isViewer: boolean;
  ownedFrom: string;
  ownedUntil?: string | null;
  source: OwnershipSource;
  sourceLabel: string;
  /** Chỉ nhân viên thấy */
  customerVehicleID?: number | null;
  ownerFullName?: string | null;
}

export interface VehicleServiceEntry {
  ownershipSequence: number;
  isPreviousOwner: boolean;
  serviceDate: string;
  mileage: number;
  servicesSummary?: string | null;
  parts: string[];
  /** Chỉ nhân viên và chủ của lần sở hữu đó thấy */
  workOrderNumber?: string | null;
  totalCost?: number | null;
}

export interface OdometerEntry {
  recordedAt: string;
  mileage: number;
  source: string;
  overrideReason?: OdometerOverrideReason | null;
  overrideReasonLabel?: string | null;
  /** Chỉ nhân viên thấy */
  overrideNote?: string | null;
}

export interface VehicleHistory {
  vin: string;
  ownerships: VehicleOwnershipEntry[];
  services: VehicleServiceEntry[];
  odometer: OdometerEntry[];
}

export interface CustomerVehicleViewModel {
  customerVehicleID: number;
  userID: string | number;
  ownerFullName?: string | null;
  carID?: number | null;
  vin: string;
  licensePlate?: string | null;
  brandID: number;
  brandName?: string | null;
  modelName: string;
  modelYear: number;
  color?: string | null;
  currentMileage: number;
  lastServiceDate?: string | null;
  nextServiceDate?: string | null;
  nextServiceMileage?: number | null;
  isActive: boolean;
  createdDate: string;
  ownedFrom?: string;
  ownedUntil?: string | null;
  ownershipSource?: OwnershipSource;
}

export interface MaintenanceHistoryViewModel {
  historyID: number;
  customerVehicleID: number;
  workOrderID: number;
  workOrderNumber?: string | null;
  serviceDate: string;
  mileage: number;
  servicesSummary?: string | null;
  totalCost: number;
  nextRecommendedServiceDate?: string | null;
  nextRecommendedMileage?: number | null;
}

export interface AppointmentServiceItem {
  serviceID: number;
  notes?: string | null;
}

export interface AppointmentRequest {
  customerVehicleID: number;
  locationID?: number | null;
  scheduledDateTime: string;
  estimatedDuration_minutes: number;
  assignedTechnicianID?: number | null;
  appointmentType: string;
  customerNote?: string | null;
  staffNote?: string | null;
  services: AppointmentServiceItem[];
}

export interface AppointmentQueryRequest {
  page?: number;
  pageSize?: number;
  status?: string | null;
  locationID?: number | null;
  technicianID?: number | null;
  fromDate?: string | null;
  toDate?: string | null;
}

/** Dùng cho PATCH /appointments/{id}/status */
export interface AppointmentStatusRequest {
  status: AppointmentStatus;
}

/** Dùng cho PUT /appointments/{id}/cancel */
export interface AppointmentCancelRequest {
  status: string;
  cancelReason?: string | null;
}

export interface AppointmentServiceViewModel {
  appointmentServiceID: number;
  serviceID: number;
  serviceName?: string | null;
  estimatedPrice: number;
  notes?: string | null;
}

export interface AppointmentViewModel {
  appointmentID: number;
  appointmentNumber: string;
  customerVehicleID: number;
  vehicleInfo?: string | null;
  locationID: number;
  locationName?: string | null;
  scheduledDateTime: string;
  estimatedDuration_minutes: number;
  assignedTechnicianID?: number | null;
  assignedTechnicianName?: string | null;
  appointmentType: string;
  status: AppointmentStatus;
  /** Tồn tại khi Appointment đã có WorkOrder — dùng để disable nút "Tạo phiếu" */
  workOrderID?: number | null;
  workOrderNumber?: string | null;
  workOrderStatus?: WorkOrderStatus | null;
  workOrderPaymentStatus?: string | null;
  workOrderDeliveredDateTime?: string | null;
  reminderSent: boolean;
  reminderSentDate?: string | null;
  customerNote?: string | null;
  staffNote?: string | null;
  cancelReason?: string | null;
  depositRequired: boolean;
  depositAmount: number;
  depositStatus: "None" | "Pending" | "Paid";
  depositTransactionRef?: string | null;
  createdDate: string;
  services?: AppointmentServiceViewModel[];
}

export interface WorkOrderRequest extends OdometerOverrideFields {
  appointmentID?: number | null;
  customerVehicleID: number;
  locationID: number;
  primaryTechnicianID: number;
  serviceAdvisorID?: number | null;
  priority?: string;
  mileageIn: number;
  customerComplaint?: string | null;
}

export interface WorkOrderStatusRequest extends OdometerOverrideFields {
  status: WorkOrderStatus;
  mileageOut?: number | null;
  diagnosis?: string | null;
  workPerformed?: string | null;
}

export interface AssignTechnicianRequest {
  technicianID: number;
}

export interface WorkOrderServiceItemRequest {
  serviceID: number;
  technicianID: number;
  laborHours: number;
  unitPrice: number;
  notes?: string | null;
}

export interface WorkOrderPartItemRequest {
  accessoryID: number;
  quantity: number;
  unitPrice: number;
  installedByTechnicianID?: number | null;
  notes?: string | null;
}

export interface WorkOrderPaymentRequest {
  /** Deposit | Final | Full */
  paymentType: "Deposit" | "Final" | "Full";
  /** Cash | Transfer | Mixed */
  paymentMethod: "Cash" | "Transfer" | "Mixed";
  cashAmount: number;
  transferAmount: number;
  discountAmount?: number;
  transactionRef?: string | null;
  note?: string | null;
}

export interface WorkOrderDeliveryRequest {
  handoverNote?: string | null;
}

export interface WorkOrderPaymentViewModel {
  workOrderPaymentID: number;
  paymentType: string;
  paymentMethod: string;
  cashAmount: number;
  transferAmount: number;
  amount: number;
  transactionRef?: string | null;
  receivedByStaffName?: string | null;
  paidDate: string;
  note?: string | null;
}

export interface WorkOrderPaymentInfoViewModel {
  workOrderID?: number;
  workOrderNumber?: string;
  amount?: number;
  amountDue?: number;
  bankName?: string | null;
  bankAccount?: string | null;
  accountNumber?: string | null;
  accountName?: string | null;
  transferContent?: string | null;
  qrImageUrl?: string | null;
  qrCodeUrl?: string | null;
  qrCode?: string | null;
  paymentUrl?: string | null;
  expiresAt?: string | null;
  expiredAt?: string | null;
  signature?: string | null;
}

export interface WorkOrderFeedbackRequest {
  rating: number;
  feedback?: string | null;
}

export interface WorkOrderQueryRequest {
  page?: number;
  pageSize?: number;
  status?: string | null;
  technicianID?: number | null;
  customerVehicleID?: number | null;
  fromDate?: string | null;
  toDate?: string | null;
}

export interface WorkOrderServiceViewModel {
  workOrderServiceID: number;
  serviceID: number;
  serviceName?: string | null;
  technicianID: number;
  technicianName?: string | null;
  laborHours: number;
  unitPrice: number;
  totalPrice: number;
  lineTotal?: number;
  status: string;
  startTime?: string | null;
  endTime?: string | null;
  notes?: string | null;
}

export interface WorkOrderPartViewModel {
  workOrderPartID: number;
  accessoryID: number;
  accessoryName?: string | null;
  accessoryImagePath?: string | null;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  lineTotal?: number;
  installedByTechnicianID?: number | null;
  installedByTechnicianName?: string | null;
  installedDate?: string | null;
  notes?: string | null;
}

export interface WorkOrderViewModel {
  workOrderID: number;
  workOrderNumber: string;
  /** Nullable — WorkOrder có thể tạo không cần Appointment (khách vãng lai) */
  appointmentID?: number | null;
  customerVehicleID: number;
  vehicleInfo?: string | null;
  locationID: number;
  locationName?: string | null;
  primaryTechnicianID?: number | null;
  primaryTechnicianName?: string | null;
  serviceAdvisorID?: number | null;
  serviceAdvisorName?: string | null;
  status: WorkOrderStatus;
  priority: string;
  startDateTime?: string | null;
  endDateTime?: string | null;
  mileageIn: number;
  mileageOut: number;
  customerComplaint?: string | null;
  diagnosis?: string | null;
  workPerformed?: string | null;
  laborCost: number;
  partsCost: number;
  serviceCost: number;
  /** Tổng giảm = ưu đãi thành viên + giảm do nhân viên nhập */
  discountAmount: number;
  memberDiscountPercent?: number;
  memberDiscountAmount?: number;
  memberDiscountSource?: "Premium" | "Rank" | null;
  taxAmount: number;
  totalAmount: number;
  depositPaid: number;
  paymentStatus: string;
  paymentMethod?: string | null;
  paidDate?: string | null;
  deliveredDateTime?: string | null;
  deliveredByStaffName?: string | null;
  customerConfirmedAt?: string | null;
  handoverNote?: string | null;
  customerRating?: number | null;
  customerFeedback?: string | null;
  warrantyMonths?: number | null;
  createdDate: string;
  services?: WorkOrderServiceViewModel[];
  parts?: WorkOrderPartViewModel[];
  payments?: WorkOrderPaymentViewModel[];
}

export interface AppointmentCheckInRequest extends OdometerOverrideFields {
  primaryTechnicianId: number;
  mileageIn: number;
  serviceAdvisorId?: number | null;
  priority?: string;
  customerComplaint?: string | null;
}

export interface AppointmentCheckInResult {
  workOrderId: number;
  workOrderNumber: string;
  servicesCount: number;
}

export type CustomerVehicleListResult = PagedResult<CustomerVehicleViewModel>;
export type AppointmentListResult = PagedResult<AppointmentViewModel>;
export type WorkOrderListResult = PagedResult<WorkOrderViewModel>;
export type WorkshopOperationResult<T = unknown> = OperationResult<T>;
