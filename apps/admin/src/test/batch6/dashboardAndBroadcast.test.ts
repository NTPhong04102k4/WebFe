import { describe, expect, it } from "vitest";
import {
  appointmentStatusLabel,
  orderStatusLabel,
  paymentStatusLabel,
  workOrderStatusLabel,
} from "../../pages/admin/dashboard/dashboardHelpers";
import { broadcastStatusLabel } from "../../pages/admin/Broadcast/broadcastHelpers";

describe("Dashboard & Broadcast Vietnamese labels (Batch 6)", () => {
  it("translates appointment, work order, order and payment statuses", () => {
    expect(appointmentStatusLabel("Scheduled")).toBe("Đã lên lịch");
    expect(appointmentStatusLabel("Confirmed")).toBe("Đã xác nhận");
    expect(appointmentStatusLabel("In-Progress")).toBe("Đang thực hiện");
    expect(workOrderStatusLabel("Open")).toBe("Mở phiếu");
    expect(workOrderStatusLabel("InProgress")).toBe("Đang sửa chữa");
    expect(workOrderStatusLabel("WaitingParts")).toBe("Chờ phụ tùng");
    expect(orderStatusLabel("Pending")).toBe("Chờ xử lý");
    expect(paymentStatusLabel("PartialPaid")).toBe("Thanh toán một phần");
  });

  it("translates broadcast statuses to Vietnamese", () => {
    expect(broadcastStatusLabel("Draft")).toBe("Nháp");
    expect(broadcastStatusLabel("Scheduled")).toBe("Đã lên lịch");
    expect(broadcastStatusLabel("Sending")).toBe("Đang gửi");
    expect(broadcastStatusLabel("Sent")).toBe("Đã gửi");
    expect(broadcastStatusLabel("Failed")).toBe("Thất bại");
    expect(broadcastStatusLabel(null)).toBe("—");
  });
});
