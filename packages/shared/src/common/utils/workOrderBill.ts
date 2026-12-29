import type { WorkOrderViewModel } from "../../services/api/functions/workshop/workshop.types";

type BillFields = Pick<
  WorkOrderViewModel,
  "totalAmount" | "discountAmount" | "memberDiscountPercent" | "memberDiscountAmount" | "memberDiscountSource"
>;

/** Tách tiền giảm của phiếu xưởng để hiển thị: ưu đãi thành viên (hệ thống tự tính) và giảm do nhân viên nhập. */
export function workOrderBill(workOrder: BillFields) {
  const discount = workOrder.discountAmount ?? 0;
  const memberDiscount = workOrder.memberDiscountAmount ?? 0;
  const source = workOrder.memberDiscountSource === "Rank" ? "hạng thành viên" : "gói Premium";
  return {
    memberDiscount,
    memberDiscountLabel: `Ưu đãi ${source} (${workOrder.memberDiscountPercent ?? 0}% tiền dịch vụ)`,
    otherDiscount: Math.max(0, discount - memberDiscount),
    netTotal: Math.max(0, (workOrder.totalAmount ?? 0) - discount),
  };
}
