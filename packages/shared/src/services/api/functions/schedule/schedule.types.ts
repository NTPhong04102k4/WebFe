/** Lịch kỹ thuật viên (QĐ-14, QĐ-32). Giờ là giờ Việt Nam, dạng "HH:mm" / ngày "yyyy-MM-dd". */
export type ShiftStatus = "Scheduled" | "PendingTransfer" | "Absent" | "Transferred" | "Rejected";

export interface ShiftViewModel {
  shiftID: number;
  technicianID: number;
  technicianName?: string | null;
  locationID: number;
  locationName?: string | null;
  /** Chi nhánh gốc của thợ; khác locationID = ca điều chuyển. */
  homeLocationID: number;
  shiftDate: string;
  startTime: string;
  endTime: string;
  status: ShiftStatus;
  absentReason?: string | null;
}

export interface ShiftRequest {
  technicianID: number;
  shiftDate: string;
  startTime: string;
  endTime: string;
}

export interface OvertimeViewModel {
  overtimeID: number;
  technicianID: number;
  technicianName?: string | null;
  workOrderID?: number | null;
  workDate: string;
  minutes: number;
  reason?: string | null;
  status: "Pending" | "Approved" | "Rejected";
  createdDate: string;
}

export interface OvertimeRequest {
  technicianID: number;
  workOrderID?: number | null;
  workDate: string;
  minutes: number;
  reason?: string | null;
}

export interface HolidayViewModel {
  holidayID: number;
  holidayDate: string;
  locationID?: number | null;
  name: string;
}

export interface HolidayRequest {
  holidayDate: string;
  locationID?: number | null;
  name: string;
}

export interface ScheduleRangeParams {
  from: string;
  to: string;
  locationId?: number;
  technicianId?: number;
}
