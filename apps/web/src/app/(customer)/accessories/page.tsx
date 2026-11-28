import type { Metadata } from "next";
import { Suspense } from "react";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { createAppQueryClient } from "@soldcars/shared/query/queryClient";
import { accessoryKeys } from "@soldcars/shared/query/accessory/keys";
import LoadingSpinner from "@soldcars/shared/components/common/LoadingSpinner";
import { fetchServerAccessories } from "@/lib/server/accessories";
import CustomerAccessoriesPage from "@/views/customer/Accessories";

export const metadata: Metadata = {
  title: "Phụ kiện xe hơi",
  description:
    "Mua phụ kiện, phụ tùng ô tô chính hãng với chế độ bảo hành đầy đủ tại SoldCars.",
};

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) return value[0] ?? "";
  return value ?? "";
}

export default async function AccessoriesPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const pageParsed = Number(firstParam(searchParams.page));
  const page = Number.isFinite(pageParsed) && pageParsed > 0 ? Math.floor(pageParsed) : 1;
  const pageSize = 12;

  const categoryID = firstParam(searchParams.categoryID);
  const brandAccessoryID = firstParam(searchParams.brandAccessoryID);
  const priceFrom = firstParam(searchParams.priceFrom);
  const priceTo = firstParam(searchParams.priceTo);

  const priceFromNum = priceFrom ? Number(priceFrom) : undefined;
  const priceToNum = priceTo ? Number(priceTo) : undefined;

  const queryParams = {
    page,
    pageSize,
    categoryID: categoryID ? Number(categoryID) : undefined,
    brandAccessoryID: brandAccessoryID ? Number(brandAccessoryID) : undefined,
    priceFrom: Number.isFinite(priceFromNum) ? priceFromNum : undefined,
    priceTo: Number.isFinite(priceToNum) ? priceToNum : undefined,
  };

  const queryClient = createAppQueryClient();
  const result = await fetchServerAccessories(queryParams);
  let serverSeededAt: number | undefined;
  if (result.status === "ok") {
    queryClient.setQueryData(accessoryKeys.list(queryParams), result.data);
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
        <CustomerAccessoriesPage
          initialFilters={{
            page,
            categoryID,
            brandAccessoryID,
            priceFrom,
            priceTo,
          }}
          serverSeededAt={serverSeededAt}
        />
      </Suspense>
    </HydrationBoundary>
  );
}
