import apiClient from "../..";
import { API } from "../../endpoints";
import type { OperationResult } from "@soldcars/shared/services/types/common.types";

/** QĐ-04 (c) + QĐ-37: một lần điều chuyển xe giữa cơ sở. */
export interface CarTransferItem {
  transferID: number;
  fromLocationID: number;
  fromLocationName?: string | null;
  toLocationID: number;
  toLocationName?: string | null;
  transferredByName?: string | null;
  transferredAt: string;
  reason?: string | null;
}

export interface CarTransferRequest {
  toLocationID: number;
  /** Bắt buộc (chốt 29/12/2026) */
  reason: string;
}

/** Trưởng phòng kinh doanh (xe ở cơ sở của mình) và Admin được điều chuyển. */
export const CAR_TRANSFER_ROLES = ["SalesManager", "Admin", "SuperAdmin"] as const;

export function canTransferCar(role: string | null | undefined): boolean {
  return !!role && (CAR_TRANSFER_ROLES as readonly string[]).includes(role);
}

/** Loại cơ sở được giữ xe (giá trị location_type trong DB). */
export const CAR_HOLDING_LOCATION_TYPES = ["Store", "Warehouse"] as const;

export const carTransferApi = {
  list: async (carId: number) => {
    const res = await apiClient.get<OperationResult<CarTransferItem[]>>(API.car.transfers(carId));
    return (res.data.data ?? []) as CarTransferItem[];
  },
  transfer: async (carId: number, body: CarTransferRequest) => {
    const res = await apiClient.post<OperationResult>(API.car.transfers(carId), body);
    return res.data;
  },
};
