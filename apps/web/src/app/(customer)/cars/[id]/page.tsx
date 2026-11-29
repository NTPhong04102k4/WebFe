import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { HydrationBoundary, dehydrate } from "@tanstack/react-query";
import { createAppQueryClient } from "@soldcars/shared/query/queryClient";
import { carKeys } from "@soldcars/shared/query/car/keys";
import {
  fetchServerCarDetail,
  fetchServerCarTechSpec,
} from "@/lib/server/cars";
import CustomerCarDetailPage from "@/views/customer/CarDetail";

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
  const carId = parseStrictPositiveId(params.id);
  if (!carId) {
    return { title: "Không tìm thấy xe" };
  }

  const result = await fetchServerCarDetail(carId);
  if (result.status === "ok") {
    const car = result.data;
    return {
      title: car.carName,
      description:
        car.shortDescription ||
        `${car.carName} ${car.modelYear ?? ""} ${car.modelName ?? ""} — xem thông số kỹ thuật, giá bán và đánh giá tại SoldCars.`.trim(),
    };
  }

  return {
    title: `Chi tiết xe #${carId}`,
    description: "Xem thông tin chi tiết, thông số kỹ thuật và giá bán xe tại SoldCars.",
  };
}

export default async function CarDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const carId = parseStrictPositiveId(params.id);
  if (!carId) {
    notFound();
  }

  const [carResult, techSpec] = await Promise.all([
    fetchServerCarDetail(carId),
    fetchServerCarTechSpec(carId),
  ]);

  if (carResult.status === "not_found") {
    notFound();
  }

  const queryClient = createAppQueryClient();
  let serverSeededAt: number | undefined;
  if (carResult.status === "ok") {
    queryClient.setQueryData(carKeys.detail(carId), carResult.data);
    serverSeededAt = Date.now();
  }
  if (techSpec !== null) {
    queryClient.setQueryData(carKeys.techSpec(carId), techSpec);
    serverSeededAt = Date.now();
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <CustomerCarDetailPage
        initialCarId={carId}
        serverSeededAt={serverSeededAt}
      />
    </HydrationBoundary>
  );
}
