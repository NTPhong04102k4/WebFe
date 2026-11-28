import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { createAppQueryClient } from "@soldcars/shared/query/queryClient";
import { accessoryKeys } from "@soldcars/shared/query/accessory/keys";
import { fetchServerAccessoryDetail } from "@/lib/server/accessories";
import CustomerAccessoryDetailPage from "@/views/customer/AccessoryDetail";

function parseStrictPositiveId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) && n > 0 ? n : null;
}

export async function generateMetadata({
  params,
}: {
  params: { id: string };
}): Promise<Metadata> {
  const id = parseStrictPositiveId(params.id);
  if (!id) {
    return { title: "Không tìm thấy phụ kiện" };
  }

  const result = await fetchServerAccessoryDetail(id);
  if (result.status === "ok") {
    return {
      title: result.data.accessoryName,
      description:
        result.data.description ||
        `${result.data.accessoryName} chính hãng, bảo hành ${result.data.warrantyMonths ?? 0} tháng tại SoldCars.`,
    };
  }

  return {
    title: `Chi tiết phụ kiện #${id}`,
    description: "Xem thông tin chi tiết, giá bán và bảo hành phụ kiện tại SoldCars.",
  };
}

export default async function AccessoryDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const id = parseStrictPositiveId(params.id);
  if (!id) {
    notFound();
  }

  const result = await fetchServerAccessoryDetail(id);
  if (result.status === "not_found") {
    notFound();
  }

  const queryClient = createAppQueryClient();
  let serverSeededAt: number | undefined;
  if (result.status === "ok") {
    queryClient.setQueryData(accessoryKeys.detail(id), result.data);
    serverSeededAt = Date.now();
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <CustomerAccessoryDetailPage
        initialAccessoryId={id}
        serverSeededAt={serverSeededAt}
      />
    </HydrationBoundary>
  );
}
