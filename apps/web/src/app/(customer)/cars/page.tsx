import type { Metadata } from "next";
import { Suspense } from "react";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { createAppQueryClient } from "@soldcars/shared/query/queryClient";
import LoadingSpinner from "@soldcars/shared/components/common/LoadingSpinner";
import {
  buildCustomerCarsQueryKey,
  fetchServerCars,
} from "@/lib/server/cars";
import CustomerCarsPage from "@/views/customer/Cars";

export const metadata: Metadata = {
  title: "Danh sách xe hơi",
  description:
    "Khám phá hàng trăm mẫu xe hơi mới và đã qua sử dụng, lọc theo hãng, kiểu dáng, tình trạng và khoảng giá tại SoldCars.",
};

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function CarsPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const search = firstParam(searchParams.search) || firstParam(searchParams.carName);
  const brandCode = firstParam(searchParams.brandCode);
  const bodyCode = firstParam(searchParams.bodyCode);
  const condition = firstParam(searchParams.condition);
  const statusRaw = firstParam(searchParams.statusCodes);
  const statusCodes = statusRaw
    ? statusRaw.split(",").filter(Boolean)
    : ["AVAILABLE"];
  const priceFrom = firstParam(searchParams.priceFrom);
  const priceTo = firstParam(searchParams.priceTo);

  const pageParsed = Number(firstParam(searchParams.page));
  const page = Number.isFinite(pageParsed) && pageParsed > 0 ? Math.floor(pageParsed) : 1;
  const pageSize = 12;

  const priceFromNum =
    priceFrom.trim() && Number.isFinite(Number(priceFrom))
      ? Number(priceFrom)
      : undefined;
  const priceToNum =
    priceTo.trim() && Number.isFinite(Number(priceTo))
      ? Number(priceTo)
      : undefined;

  const queryClient = createAppQueryClient();
  const result = await fetchServerCars({
    pageIndex: page,
    pageSize,
    search,
    brandCode,
    bodyCode,
    priceFrom: priceFromNum,
    priceTo: priceToNum,
    condition,
    statusCodes,
  });

  let serverSeededAt: number | undefined;
  if (result.status === "ok") {
    const queryKey = buildCustomerCarsQueryKey({
      page,
      pageSize,
      search,
      brandCode,
      bodyCode,
      priceFromNum,
      priceToNum,
      condition,
      statusCodes,
    });
    queryClient.setQueryData(queryKey, result.data);
    serverSeededAt = Date.now();
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <Suspense
        fallback={
          <div className="flex min-h-[200px] items-center justify-center">
            <LoadingSpinner size="lg" />
          </div>
        }
      >
        <CustomerCarsPage
          initialFilters={{
            page,
            search,
            brandCode,
            bodyCode,
            condition,
            statusCodes,
            priceFrom,
            priceTo,
          }}
          serverSeededAt={serverSeededAt}
        />
      </Suspense>
    </HydrationBoundary>
  );
}
