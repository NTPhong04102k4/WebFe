const UNAVAILABLE_LABELS: Record<string, string> = {
  RESERVED: "Đã đặt cọc",
  SOLD: "Đã bán",
  MAINTENANCE: "Đang bảo dưỡng",
  INCOMING: "Sắp về",
  INACTIVE: "Ngừng kinh doanh",
};

function normalizeStatus(statusCode: string | null | undefined): string {
  return (statusCode ?? "").trim().toUpperCase();
}

export function isCarPurchasable(
  statusCode: string | null | undefined,
): boolean {
  return normalizeStatus(statusCode) === "AVAILABLE";
}

export function getCarUnavailableLabel(
  statusCode: string | null | undefined,
): string | null {
  const code = normalizeStatus(statusCode);
  if (code === "AVAILABLE") return null;
  if (!code) return "Tạm ngừng bán";
  return UNAVAILABLE_LABELS[code] ?? "Tạm ngừng bán";
}

export function getCompareAtPrice(car: {
  price?: number | null;
  salePrice?: number | null;
}): number | null {
  const { price, salePrice } = car;
  if (
    typeof price === "number" &&
    Number.isFinite(price) &&
    price > 0 &&
    typeof salePrice === "number" &&
    Number.isFinite(salePrice) &&
    salePrice > 0 &&
    salePrice < price
  ) {
    return price;
  }
  return null;
}
