import apiClient from "../../index";
import { API } from "../../endpoints";

export interface CarInspectionSummary {
  inspectionCode: string;
  inspectedAt: string;
  validUntil: string;
  odometerKm: number;
  result: string;
  totalItems: number;
  passedItems: number;
  inspectorName: string;
  isValid: boolean;
  isDemo: boolean;
}

interface Envelope<T> {
  success?: boolean;
  data?: T;
}

export async function getCarLatestInspection(
  carId: number
): Promise<CarInspectionSummary | null> {
  try {
    const res = await apiClient.get<Envelope<CarInspectionSummary>>(
      API.car.inspection(carId),
      {
        suppressErrorHandling: true,
        suppressErrorToast: true,
      } as Record<string, unknown>
    );
    const payload = res.data;
    if (payload && typeof payload === "object" && "data" in payload) {
      return payload.data ?? null;
    }
    return (payload as unknown as CarInspectionSummary) ?? null;
  } catch (err) {
    const status = (err as { response?: { status?: number } })?.response?.status;
    if (status === 404) return null;
    throw err;
  }
}
