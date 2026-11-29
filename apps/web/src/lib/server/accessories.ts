import { cache } from "react";
import { API } from "@soldcars/shared/services/api/endpoints";
import type {
  AccessoryDetailResponse,
  AccessoryListResponse,
} from "@soldcars/shared/shared/types/Reponse/accessories/accessory";
import type { OperationResult } from "@soldcars/shared/services/types/common.types";
import {
  fetchServerJson,
  unwrapOperationResult,
  type ServerFetchResult,
} from "./fetchApi";

export interface ServerAccessoriesFilterParams {
  page?: number;
  pageSize?: number;
  categoryID?: number;
  brandAccessoryID?: number;
  priceFrom?: number;
  priceTo?: number;
}

export async function fetchServerAccessories(
  params: ServerAccessoriesFilterParams
): Promise<ServerFetchResult<AccessoryListResponse>> {
  const result = await fetchServerJson<AccessoryListResponse>(
    API.accessory.all,
    {
      page: params.page ?? 1,
      pageSize: params.pageSize ?? 12,
      categoryID: params.categoryID ?? undefined,
      brandAccessoryID: params.brandAccessoryID ?? undefined,
      priceFrom: params.priceFrom ?? undefined,
      priceTo: params.priceTo ?? undefined,
      sortDescending: false,
    }
  );

  if (result.status !== "ok") return result;

  const data = result.data;
  if (!data || typeof data !== "object" || !Array.isArray(data.items)) {
    return { status: "error" };
  }

  return { status: "ok", data };
}

export const fetchServerAccessoryDetail = cache(
  async (id: number): Promise<ServerFetchResult<AccessoryDetailResponse>> => {
    const result = await fetchServerJson<
      OperationResult<AccessoryDetailResponse> | AccessoryDetailResponse
    >(API.accessory.detail(id));

    if (result.status !== "ok") return result;

    const raw = result.data;
    if (raw && typeof raw === "object" && "success" in raw && raw.success === false) {
      return { status: "not_found" };
    }

    const item = unwrapOperationResult<AccessoryDetailResponse>(raw);
    if (!item || typeof item !== "object") {
      return { status: "not_found" };
    }

    return { status: "ok", data: item };
  }
);
