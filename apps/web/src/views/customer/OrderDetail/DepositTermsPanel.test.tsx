import { fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test, vi } from "vitest";
import { DepositTermsPanel } from "./DepositTermsPanel";

const accept = vi.fn();
vi.mock("@soldcars/shared/query/order/useOrderQueries", () => ({
  useDepositTerms: () => ({ isLoading: false, error: null, data: { version: 3, content: "Đổi ý trong 48 giờ: hoàn 100%.", effectiveFrom: "2026-12-27" } }),
  useAcceptDepositTerms: () => ({ mutate: accept, isPending: false, error: null }),
}));

function renderPanel() {
  render(
    <QueryClientProvider client={new QueryClient()}>
      <DepositTermsPanel orderNumber="SC20261227000000000001" />
    </QueryClientProvider>
  );
}

describe("DepositTermsPanel (QĐ-44)", () => {
  test("hiện nội dung điều khoản đang hiệu lực", () => {
    renderPanel();
    expect(screen.getByText("Đổi ý trong 48 giờ: hoàn 100%.")).toBeTruthy();
  });

  test("chưa tick đồng ý thì nút nhận mã chuyển khoản bị khoá", () => {
    renderPanel();
    const button = screen.getByRole("button", { name: "Đồng ý và nhận mã chuyển khoản cọc" }) as HTMLButtonElement;
    expect(button.disabled).toBe(true);
  });

  test("tick đồng ý rồi bấm nút thì gửi đúng phiên bản điều khoản", () => {
    renderPanel();
    fireEvent.click(screen.getByRole("checkbox"));
    fireEvent.click(screen.getByRole("button", { name: "Đồng ý và nhận mã chuyển khoản cọc" }));
    expect(accept).toHaveBeenCalledWith(3);
  });
});
