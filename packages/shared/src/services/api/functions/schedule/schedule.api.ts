import apiClient from "@soldcars/shared/services/api/axiosInstance";
import { API } from "../../endpoints";
import type { ApiRequestOptions } from "../../requestOptions";
import { withSignal } from "../../requestOptions";
import type { OperationResult } from "@soldcars/shared/services/types/common.types";
import type {
  HolidayRequest,
  HolidayViewModel,
  OvertimeRequest,
  OvertimeViewModel,
  ScheduleRangeParams,
  ShiftRequest,
  ShiftViewModel,
} from "./schedule.types";
import { postIdempotent } from "../../idempotency";   // QĐ-05 C1: POST xưởng gửi kèm Idempotency-Key

const r = API.schedule;

export const scheduleApi = {
  shifts: async (params: ScheduleRangeParams, options?: ApiRequestOptions) =>
    (await apiClient.get<OperationResult<ShiftViewModel[]>>(r.shifts, withSignal({ params }, options))).data.data ?? [],
  createShift: async (body: ShiftRequest) =>
    (await postIdempotent<OperationResult<{ shiftID: number; status: string }>>(r.shifts, body)).data,
  markAbsent: async (id: number, reason: string) =>
    (await apiClient.patch<OperationResult<{ reassignCount: number }>>(r.shiftAbsent(id), { reason })).data,
  decideTransfer: async (id: number, approve: boolean) =>
    (await apiClient.patch<OperationResult>(approve ? r.shiftApproveTransfer(id) : r.shiftRejectTransfer(id))).data,
  overtime: async (params: ScheduleRangeParams, options?: ApiRequestOptions) =>
    (await apiClient.get<OperationResult<OvertimeViewModel[]>>(r.overtime, withSignal({ params }, options))).data.data ?? [],
  requestOvertime: async (body: OvertimeRequest) =>
    (await postIdempotent<OperationResult<{ overtimeID: number }>>(r.overtime, body)).data,
  decideOvertime: async (id: number, approve: boolean) =>
    (await apiClient.patch<OperationResult>(approve ? r.overtimeApprove(id) : r.overtimeReject(id))).data,
  holidays: async (params: { from: string; to: string; locationId?: number }, options?: ApiRequestOptions) =>
    (await apiClient.get<OperationResult<HolidayViewModel[]>>(r.holidays, withSignal({ params }, options))).data.data ?? [],
  addHoliday: async (body: HolidayRequest) =>
    (await postIdempotent<OperationResult<{ holidayID: number }>>(r.holidays, body)).data,
  deleteHoliday: async (id: number) => (await apiClient.delete<OperationResult>(r.holiday(id))).data,
  reassignAppointment: async (id: number, body: { technicianID: number; scheduledDateTime?: string | null }) =>
    (await apiClient.patch<OperationResult>(r.appointmentReassign(id), body)).data,
  carryOver: async (workOrderId: number, minutes: number) =>
    (await postIdempotent<OperationResult<{ carryOverDate: string; from: string; to: string }>>(r.workOrderCarryOver(workOrderId), { minutes })).data,
};
