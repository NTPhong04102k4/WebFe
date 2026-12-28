import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { scheduleApi } from "@soldcars/shared/services/api/functions/schedule/schedule.api";
import type {
  HolidayRequest,
  OvertimeRequest,
  ScheduleRangeParams,
  ShiftRequest,
} from "@soldcars/shared/services/api/functions/schedule/schedule.types";

export const scheduleKeys = {
  all: ["schedule"] as const,
  shifts: (p: ScheduleRangeParams) => [...scheduleKeys.all, "shifts", p] as const,
  overtime: (p: ScheduleRangeParams) => [...scheduleKeys.all, "overtime", p] as const,
  holidays: (p: { from: string; to: string; locationId?: number }) => [...scheduleKeys.all, "holidays", p] as const,
};

export function useShifts(params: ScheduleRangeParams, enabled = true) {
  return useQuery({
    queryKey: scheduleKeys.shifts(params),
    queryFn: ({ signal }) => scheduleApi.shifts(params, { signal }),
    enabled,
    staleTime: 30_000,
  });
}

export function useOvertime(params: ScheduleRangeParams, enabled = true) {
  return useQuery({
    queryKey: scheduleKeys.overtime(params),
    queryFn: ({ signal }) => scheduleApi.overtime(params, { signal }),
    enabled,
    staleTime: 30_000,
  });
}

export function useHolidays(params: { from: string; to: string; locationId?: number }) {
  return useQuery({
    queryKey: scheduleKeys.holidays(params),
    queryFn: ({ signal }) => scheduleApi.holidays(params, { signal }),
    staleTime: 5 * 60_000,
  });
}

/** Mọi thao tác lịch: thành công thì làm mới lịch, lịch hẹn, phiếu sửa và chuông. */
export function useScheduleMutations() {
  const qc = useQueryClient();
  const refresh = () => {
    qc.invalidateQueries({ queryKey: scheduleKeys.all });
    qc.invalidateQueries({ queryKey: ["workshop"] });
    qc.invalidateQueries({ queryKey: ["staff-notifications"] });
  };
  return {
    createShift: useMutation({ mutationFn: (b: ShiftRequest) => scheduleApi.createShift(b), onSuccess: refresh }),
    markAbsent: useMutation({ mutationFn: (v: { id: number; reason: string }) => scheduleApi.markAbsent(v.id, v.reason), onSuccess: refresh }),
    decideTransfer: useMutation({ mutationFn: (v: { id: number; approve: boolean }) => scheduleApi.decideTransfer(v.id, v.approve), onSuccess: refresh }),
    requestOvertime: useMutation({ mutationFn: (b: OvertimeRequest) => scheduleApi.requestOvertime(b), onSuccess: refresh }),
    decideOvertime: useMutation({ mutationFn: (v: { id: number; approve: boolean }) => scheduleApi.decideOvertime(v.id, v.approve), onSuccess: refresh }),
    addHoliday: useMutation({ mutationFn: (b: HolidayRequest) => scheduleApi.addHoliday(b), onSuccess: refresh }),
    deleteHoliday: useMutation({ mutationFn: (id: number) => scheduleApi.deleteHoliday(id), onSuccess: refresh }),
    reassignAppointment: useMutation({
      mutationFn: (v: { id: number; technicianID: number; scheduledDateTime?: string | null }) =>
        scheduleApi.reassignAppointment(v.id, { technicianID: v.technicianID, scheduledDateTime: v.scheduledDateTime }),
      onSuccess: refresh,
    }),
    carryOver: useMutation({ mutationFn: (v: { workOrderId: number; minutes: number }) => scheduleApi.carryOver(v.workOrderId, v.minutes), onSuccess: refresh }),
  };
}
