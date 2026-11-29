import { render, screen } from "@testing-library/react";
import { QueryClientProvider } from "@tanstack/react-query";
import { describe, expect, test, vi } from "vitest";
import { createAppQueryClient } from "@soldcars/shared/query/queryClient";
import CustomerLayout from "@/components/layout/CustomerLayout";
import { getSafeRedirectPath } from "@/lib/navigation";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn() }),
  usePathname: () => "/cars",
  useSearchParams: () => new URLSearchParams(),
}));

describe("CustomerLayout & Web helpers", () => {
  test("render CustomerLayout kem thuong hieu tren route cong khai", async () => {
    const qc = createAppQueryClient();
    qc.setDefaultOptions({ queries: { retry: false } });

    render(
      <QueryClientProvider client={qc}>
        <CustomerLayout>
          <div>Noi dung trang xe</div>
        </CustomerLayout>
      </QueryClientProvider>
    );

    const brand = await screen.findAllByText("SoldCars");
    expect(brand.length).toBeGreaterThan(0);
  });

  test("getSafeRedirectPath chan open redirect", () => {
    expect(getSafeRedirectPath("/orders")).toBe("/orders");
    expect(getSafeRedirectPath("/orders/123?tab=1")).toBe("/orders/123?tab=1");
    expect(getSafeRedirectPath("https://evil.com")).toBe("/");
    expect(getSafeRedirectPath("//evil.com")).toBe("/");
    expect(getSafeRedirectPath("/\\evil.com")).toBe("/");
    expect(getSafeRedirectPath(null)).toBe("/");
  });
});
