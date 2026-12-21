import { describe, expect, it } from "vitest";
import {
  getOrderStatusLabel,
  getOrderTypeLabel,
  getPaymentStatusLabel,
  isAwaitingPayment,
  shouldPollOrder,
} from "@/lib/orderStatus";

describe("getOrderStatusLabel", () => {
  it("Pending", () => expect(getOrderStatusLabel("Pending")).toBe("Chờ xác nhận"));
  it("Approved", () => expect(getOrderStatusLabel("Approved")).toBe("Đã duyệt"));
  it("Viewed", () => expect(getOrderStatusLabel("Viewed")).toBe("Đã xem xe"));
  it("Deposited", () => expect(getOrderStatusLabel("Deposited")).toBe("Đã đặt cọc"));
  it("Confirmed", () => expect(getOrderStatusLabel("Confirmed")).toBe("Đã xác nhận"));
  it("Processing", () => expect(getOrderStatusLabel("Processing")).toBe("Đang xử lý"));
  it("Delivered", () => expect(getOrderStatusLabel("Delivered")).toBe("Đã giao"));
  it("Completed", () => expect(getOrderStatusLabel("Completed")).toBe("Hoàn tất"));
  it("Cancelled", () => expect(getOrderStatusLabel("Cancelled")).toBe("Đã hủy"));
  it("unknown", () => expect(getOrderStatusLabel("Weird")).toBe("Không xác định"));
  it("null", () => expect(getOrderStatusLabel(null)).toBe("Không xác định"));
});

describe("getPaymentStatusLabel", () => {
  it("Pending", () => expect(getPaymentStatusLabel("Pending")).toBe("Chờ thanh toán"));
  it("PartialPaid", () => expect(getPaymentStatusLabel("PartialPaid")).toBe("Thanh toán một phần"));
  it("Paid", () => expect(getPaymentStatusLabel("Paid")).toBe("Đã thanh toán"));
  it("Failed", () => expect(getPaymentStatusLabel("Failed")).toBe("Thất bại"));
  it("Refunded", () => expect(getPaymentStatusLabel("Refunded")).toBe("Hoàn tiền"));
  it("unknown", () => expect(getPaymentStatusLabel(undefined)).toBe("Không xác định"));
});

describe("getOrderTypeLabel", () => {
  it("Car", () => expect(getOrderTypeLabel("Car")).toBe("Xe"));
  it("Accessory", () => expect(getOrderTypeLabel("Accessory")).toBe("Phụ kiện"));
  it("Mixed", () => expect(getOrderTypeLabel("Mixed")).toBe("Xe & phụ kiện"));
  it("unknown", () => expect(getOrderTypeLabel("Service")).toBe("Khác"));
});

describe("isAwaitingPayment", () => {
  it("pending payment on pending order", () => {
    expect(isAwaitingPayment({ paymentStatus: "Pending", orderStatus: "Pending" })).toBe(true);
  });
  it("partial payment", () => {
    expect(isAwaitingPayment({ paymentStatus: "PartialPaid", orderStatus: "Deposited" })).toBe(true);
  });
  it("cancelled order is not awaiting", () => {
    expect(isAwaitingPayment({ paymentStatus: "Pending", orderStatus: "Cancelled" })).toBe(false);
  });
  it("paid is not awaiting", () => {
    expect(isAwaitingPayment({ paymentStatus: "Paid", orderStatus: "Confirmed" })).toBe(false);
  });
});

describe("isAwaitingPayment — đơn có xe", () => {
  it("đơn xe chờ duyệt chưa nhận tiền", () => {
    expect(isAwaitingPayment({ paymentStatus: "Pending", orderStatus: "Pending", orderType: "Car" })).toBe(false);
  });
  it("đơn xe đã duyệt nhưng chưa xem xe chưa nhận tiền", () => {
    expect(isAwaitingPayment({ paymentStatus: "Pending", orderStatus: "Approved", orderType: "Car" })).toBe(false);
  });
  it("đơn xe đã xem xe thì chờ đặt cọc", () => {
    expect(isAwaitingPayment({ paymentStatus: "Pending", orderStatus: "Viewed", orderType: "Car" })).toBe(true);
  });
  it("đơn xe đã cọc thì chờ phần còn lại", () => {
    expect(isAwaitingPayment({ paymentStatus: "PartialPaid", orderStatus: "Deposited", orderType: "Mixed" })).toBe(true);
  });
  it("đơn chỉ có phụ kiện chờ thanh toán ngay", () => {
    expect(isAwaitingPayment({ paymentStatus: "Pending", orderStatus: "Pending", orderType: "Accessory" })).toBe(true);
  });
});

describe("shouldPollOrder", () => {
  it("polls before data arrives", () => {
    expect(shouldPollOrder(undefined)).toBe(true);
  });
  it("polls while awaiting payment", () => {
    expect(shouldPollOrder({ paymentStatus: "Pending", orderStatus: "Pending" })).toBe(true);
  });
  it("stops when paid", () => {
    expect(shouldPollOrder({ paymentStatus: "Paid", orderStatus: "Confirmed" })).toBe(false);
  });
  it("stops when failed", () => {
    expect(shouldPollOrder({ paymentStatus: "Failed", orderStatus: "Pending" })).toBe(false);
  });
  it("stops when refunded", () => {
    expect(shouldPollOrder({ paymentStatus: "Refunded", orderStatus: "Cancelled" })).toBe(false);
  });
  it("stops when order is cancelled", () => {
    expect(shouldPollOrder({ paymentStatus: "Pending", orderStatus: "Cancelled" })).toBe(false);
  });
});
