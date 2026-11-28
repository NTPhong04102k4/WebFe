import { cache } from "react";
import { API } from "@soldcars/shared/services/api/endpoints";
import type {
  CarDetailResponse,
  CarResponse,
  CarResponseItem,
} from "@soldcars/shared/shared/types/Reponse/Car";
import type { OperationResult, PagedResponse } from "@soldcars/shared/services/types/common.types";
import {
  fetchServerJson,
  unwrapOperationResult,
  type ServerFetchResult,
} from "./fetchApi";

export type ServerCarDetailView = CarResponseItem & Partial<CarDetailResponse>;

export interface ServerCarsFilterParams {
  pageIndex?: number;
  pageSize?: number;
  search?: string;
  brandCode?: string;
  bodyCode?: string;
  priceFrom?: number;
  priceTo?: number;
  condition?: string;
  statusCodes?: string[];
}

export function buildCustomerCarsQueryKey(filters: {
  page: number;
  pageSize: number;
  search: string;
  brandCode: string;
  bodyCode: string;
  priceFromNum: number | undefined;
  priceToNum: number | undefined;
  condition: string;
  statusCodes: string[];
}) {
  return [
    "customer-cars",
    filters.page,
    filters.pageSize,
    filters.search,
    filters.brandCode,
    filters.bodyCode,
    filters.priceFromNum,
    filters.priceToNum,
    filters.condition,
    filters.statusCodes,
  ] as const;
}

export async function fetchServerCars(
  params: ServerCarsFilterParams
): Promise<ServerFetchResult<CarResponse>> {
  const statusCodes =
    params.statusCodes && params.statusCodes.length > 0
      ? params.statusCodes.join(",")
      : undefined;

  const result = await fetchServerJson<
    OperationResult<PagedResponse<CarResponseItem>>
  >(API.car.paging, {
    pageIndex: params.pageIndex ?? 1,
    pageSize: params.pageSize ?? 12,
    search: params.search?.trim() || undefined,
    brandCode: params.brandCode?.trim() || undefined,
    bodyCode: params.bodyCode?.trim() || undefined,
    priceFrom: params.priceFrom ?? undefined,
    priceTo: params.priceTo ?? undefined,
    conditions: params.condition || undefined,
    statusCodes,
  });

  if (result.status !== "ok") return result;

  const payload = result.data;
  if (payload && typeof payload === "object" && payload.success === false) {
    return { status: "error" };
  }

  const page = payload?.data ?? { data: [], totalCount: 0 };
  return {
    status: "ok",
    data: {
      data: Array.isArray(page.data) ? page.data : [],
      totalCount: typeof page.totalCount === "number" ? page.totalCount : 0,
    },
  };
}

export const fetchServerCarDetail = cache(
  async (id: number): Promise<ServerFetchResult<ServerCarDetailView>> => {
    const result = await fetchServerJson<
      OperationResult<ServerCarDetailView> | ServerCarDetailView
    >(API.car.detail(id));

    if (result.status !== "ok") return result;

    const raw = result.data;
    if (raw && typeof raw === "object" && "success" in raw && raw.success === false) {
      return { status: "not_found" };
    }

    const car = unwrapOperationResult<ServerCarDetailView>(raw);
    if (!car || typeof car !== "object") {
      return { status: "not_found" };
    }

    return { status: "ok", data: car };
  }
);

export async function fetchServerCarTechSpec(
  id: number
): Promise<CarDetailResponse | null> {
  const result = await fetchServerJson<
    OperationResult<CarDetailResponse> | CarDetailResponse
  >(API.car.techSpecGet(id));

  if (result.status !== "ok") return null;

  const raw = result.data;
  if (raw && typeof raw === "object" && "success" in raw && raw.success === false) {
    return null;
  }

  return unwrapOperationResult<CarDetailResponse>(raw) ?? null;
}
