import { useQuery } from "@tanstack/react-query";
import {
  getCarLatestInspection,
  type CarInspectionSummary,
} from "../../services/api/functions/Cars/inspection.api";

export function useCarInspection(carId: number | null) {
  return useQuery<CarInspectionSummary | null>({
    queryKey: ["car-inspection", carId],
    queryFn: () => getCarLatestInspection(carId!),
    enabled: carId != null && carId > 0,
    retry: false,
    staleTime: 60_000,
  });
}
