import { describe, expect, it } from "vitest";
import {
  paymentMethodLabel,
  workOrderPaymentStatusLabel,
  workOrderStatusLabel,
} from "../../views/account/work-orders/WorkOrdersPage";

describe("workOrdersPage labels (Batch 4)", () => {
  it("translates work order statuses to Vietnamese", () => {
    expect(workOrderStatusLabel("Open")).toBe("Mở");
    expect(workOrderStatusLabel("InProgress")).toBe("Đang tiến hành");
    expect(workOrderStatusLabel("WaitingParts")).toBe("Chờ phụ tùng");
    expect(workOrderStatusLabel("AwaitingHandover")).toBe("Chờ bàn giao");
    expect(workOrderStatusLabel("Delivered")).toBe("Đã giao xe");
    expect(workOrderStatusLabel("Cancelled")).toBe("Đã hủy");
    expect(workOrderStatusLabel(null)).toBe("—");
  });

  it("translates payment statuses and methods to Vietnamese", () => {
    expect(workOrderPaymentStatusLabel("Pending")).toBe("Chờ thanh toán");
    expect(workOrderPaymentStatusLabel("PartialPaid")).toBe("Thanh toán một phần");
    expect(workOrderPaymentStatusLabel("Paid")).toBe("Đã thanh toán");
    expect(workOrderPaymentStatusLabel("Failed")).toBe("Thất bại");
    expect(paymentMethodLabel("Cash")).toBe("Tiền mặt");
    expect(paymentMethodLabel("Transfer")).toBe("Chuyển khoản");
    expect(paymentMethodLabel("Mixed")).toBe("Kết hợp");
    expect(paymentMethodLabel(undefined)).toBe("—");
  });
});
