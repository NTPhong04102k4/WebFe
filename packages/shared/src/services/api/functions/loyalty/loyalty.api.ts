import apiClient from "../../index";
import { API } from "../../endpoints";
import type { LoyaltySummaryResponse } from "./loyalty.types";

interface ApiEnvelope<T> {
  success?: boolean;
  data?: T;
  message?: string;
}

export async function getMyLoyaltySummary(): Promise<LoyaltySummaryResponse> {
  const res = await apiClient.get<ApiEnvelope<LoyaltySummaryResponse>>(API.loyalty.me);
  const payload = res.data;
  if (payload && typeof payload === "object" && "data" in payload && payload.data) {
    return payload.data;
  }
  return payload as unknown as LoyaltySummaryResponse;
}
