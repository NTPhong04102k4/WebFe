export function parsePriceInput(raw: string): number | undefined {
  const cleaned = raw.replace(/[\s.,đĐ₫]/g, "");
  if (!cleaned || !/^\d+$/.test(cleaned)) return undefined;
  const value = Number(cleaned);
  if (!Number.isSafeInteger(value) || value < 0) return undefined;
  return value;
}

export function validatePriceRange(
  from: number | undefined,
  to: number | undefined,
): string | null {
  if (from !== undefined && to !== undefined && from > to) {
    return "Giá từ phải nhỏ hơn hoặc bằng giá đến.";
  }
  return null;
}

export function resolveEffectivePageSize(a: {
  requestedPageSize: number;
  returnedCount: number;
  total: number;
  page: number;
}): number {
  const { requestedPageSize, returnedCount, total, page } = a;
  if (
    returnedCount > 0 &&
    returnedCount < requestedPageSize &&
    (page - 1) * requestedPageSize + returnedCount < total
  ) {
    return returnedCount;
  }
  return requestedPageSize;
}

export function computeTotalPages(total: number, pageSize: number): number {
  if (
    !Number.isFinite(total) ||
    total <= 0 ||
    !Number.isFinite(pageSize) ||
    pageSize <= 0
  ) {
    return 1;
  }
  return Math.max(1, Math.ceil(total / pageSize));
}

export function clampPage(page: number, totalPages: number): number {
  const maxPage =
    Number.isFinite(totalPages) && totalPages >= 1
      ? Math.floor(totalPages)
      : 1;
  if (!Number.isFinite(page)) return 1;
  return Math.min(maxPage, Math.max(1, Math.floor(page)));
}
