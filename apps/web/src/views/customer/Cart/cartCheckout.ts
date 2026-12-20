import { formatCurrency } from "@soldcars/shared/common/utils/formatCurrency";

export type CheckoutItem = {
  type: "car" | "accessory";
  id: number;
  price: number;
  quantity: number;
  isAvailable?: boolean;
};

export const itemKey = (i: { type: string; id: number }): string =>
  `${i.type}-${i.id}`;

export function filterCheckoutItems<T extends CheckoutItem>(
  items: T[],
  selectedKeys: Set<string>,
): T[] {
  return items.filter(
    (item) => selectedKeys.has(itemKey(item)) && item.isAvailable !== false,
  );
}

export function clampPage(page: number, totalPages: number): number {
  const maxPage =
    Number.isFinite(totalPages) && totalPages >= 1
      ? Math.floor(totalPages)
      : 1;
  if (!Number.isFinite(page)) return 1;
  return Math.min(maxPage, Math.max(1, Math.floor(page)));
}

export function resolveInstallment(a: {
  isInstallment: boolean;
  hasCarInSelection: boolean;
  paymentMethod: string;
}): boolean {
  return (
    a.isInstallment &&
    a.hasCarInSelection &&
    a.paymentMethod === "BANK_TRANSFER"
  );
}

export function validateDownPayment(a: {
  downPayment: number;
  minDownPayment: number | null;
  carTotal: number;
}): string | null {
  const { downPayment, minDownPayment, carTotal } = a;
  if (!Number.isFinite(downPayment) || downPayment <= 0) {
    return "Vui lòng nhập số tiền đặt cọc.";
  }
  if (minDownPayment != null && downPayment < minDownPayment) {
    return `Tiền đặt cọc tối thiểu ${formatCurrency(minDownPayment)}.`;
  }
  if (carTotal > 0 && downPayment >= carTotal) {
    return "Tiền đặt cọc phải nhỏ hơn tổng giá xe.";
  }
  return null;
}
