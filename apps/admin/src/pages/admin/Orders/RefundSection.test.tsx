import { render, screen } from "@testing-library/react";
import { describe, expect, test, vi, beforeEach } from "vitest";
import type { OrderViewModel } from "@soldcars/shared/services/api/functions/orders/order.api";
import { RefundSection } from "./RefundSection";

let role = "Accountant";
let rows: unknown[] = [];
vi.mock("@soldcars/shared/stores/authStore", () => ({
  useAuthStore: (pick: (s: { user: { role: string } }) => unknown) => pick({ user: { role } }),
}));
vi.mock("@soldcars/shared/query/order/useOrderQueries", () => ({
  useRefundRequests: () => ({ isLoading: false, data: { data: rows, totalCount: rows.length } }),
  useRefundMutations: () => ({
    create: { mutate: vi.fn(), isPending: false },
    decide: { mutate: vi.fn(), isPending: false },
    paid: { mutate: vi.fn(), isPending: false },
  }),
}));

const order = { orderNumber: "SC1", paymentStatus: "PartialPaid", orderStatus: "Deposited" } as OrderViewModel;
const pending = { refundRequestID: 7, orderNumber: "SC1", reasonCode: "H3", refundAmount: 50_000_000, compensationAmount: 0, status: "Pending", requestedByStaffID: 18, requestedAt: "2026-12-27" };
const approved = { ...pending, status: "Approved", payoutDueBy: "2027-01-05" };

describe("RefundSection (QĐ-38, QĐ-41…QĐ-43)", () => {
  beforeEach(() => { role = "Accountant"; rows = []; });

  test("Sales không thấy khu hoàn cọc", () => {
    role = "Sales";
    const { container } = render(<RefundSection order={order} />);
    expect(container.innerHTML).toBe("");
  });

  test("Kế toán thấy form tạo yêu cầu khi đơn đã có tiền", () => {
    render(<RefundSection order={order} />);
    expect(screen.getByRole("button", { name: "Gửi yêu cầu hoàn" })).toBeTruthy();
  });

  test("đang có yêu cầu chờ duyệt thì kế toán không tạo thêm", () => {
    rows = [pending];
    render(<RefundSection order={order} />);
    expect(screen.queryByRole("button", { name: "Gửi yêu cầu hoàn" })).toBeNull();
  });

  test("SalesManager thấy nút duyệt cho yêu cầu chờ duyệt", () => {
    role = "SalesManager";
    rows = [pending];
    render(<RefundSection order={order} />);
    expect(screen.getByRole("button", { name: "Duyệt hoàn" })).toBeTruthy();
  });

  test("kế toán không thấy nút duyệt", () => {
    rows = [pending];
    render(<RefundSection order={order} />);
    expect(screen.queryByRole("button", { name: "Duyệt hoàn" })).toBeNull();
  });

  test("yêu cầu đã duyệt hiện hạn chuyển tiền và nút xác nhận cho kế toán", () => {
    rows = [approved];
    render(<RefundSection order={order} />);
    expect(screen.getByRole("button", { name: "Xác nhận đã chuyển" })).toBeTruthy();
  });

  test("R-13: yêu cầu có chứng từ hiện nút xem chứng từ", () => {
    role = "SalesManager";
    rows = [{ ...pending, hasEvidence: true }];
    render(<RefundSection order={order} />);
    expect(screen.getByRole("button", { name: "Xem chứng từ" })).toBeTruthy();
  });

  test("R-13: yêu cầu không có chứng từ thì không có nút xem", () => {
    role = "SalesManager";
    rows = [pending];
    render(<RefundSection order={order} />);
    expect(screen.queryByRole("button", { name: "Xem chứng từ" })).toBeNull();
  });

  test("R-13: kế toán có ô tải chứng từ khi tạo yêu cầu", () => {
    render(<RefundSection order={order} />);
    expect(screen.getByLabelText(/Chứng từ \(PDF hoặc ảnh/)).toBeTruthy();
  });
});
