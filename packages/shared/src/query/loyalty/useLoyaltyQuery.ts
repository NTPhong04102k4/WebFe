import { useQuery } from "@tanstack/react-query";
import { useAuthStore } from "../../stores/authStore";
import { getMyLoyaltySummary } from "../../services/api/functions/loyalty/loyalty.api";
import type { LoyaltySummaryResponse } from "../../services/api/functions/loyalty/loyalty.types";

export const LOYALTY_KEYS = {
  all: ["loyalty"] as const,
  me: () => [...LOYALTY_KEYS.all, "me"] as const,
};

export function useMyLoyalty(enabled = true) {
  const accessToken = useAuthStore((s) => s.accessToken);
  return useQuery<LoyaltySummaryResponse>({
    queryKey: LOYALTY_KEYS.me(),
    queryFn: getMyLoyaltySummary,
    enabled: Boolean(accessToken) && enabled,
    staleTime: 60_000,
  });
}
