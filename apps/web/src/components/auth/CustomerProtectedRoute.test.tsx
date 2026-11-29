import { act, render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import {
  markVoluntaryLogout,
  resetAuthTransition,
} from "@/lib/authTransition";
import CustomerProtectedRoute from "./CustomerProtectedRoute";

const mockReplace = vi.fn();
let mockPathname = "/orders";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: mockReplace,
    back: vi.fn(),
  }),
  usePathname: () => mockPathname,
}));

vi.mock("@/components/providers/WebProviders", () => ({
  useAuthBootstrapReady: () => true,
}));

function makeJwt(payload: Record<string, unknown>): string {
  const header = btoa(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = btoa(JSON.stringify(payload));
  return `${header}.${body}.sig`;
}

describe("CustomerProtectedRoute", () => {
  beforeEach(() => {
    mockReplace.mockReset();
    mockPathname = "/orders";
    resetAuthTransition();
    useAuthStore.setState({
      accessToken: null,
      refreshToken: null,
      user: null,
    });
  });

  test("chuyen ve /auth/login?redirect=... khi chua dang nhap", async () => {
    render(
      <CustomerProtectedRoute>
        <div>Orders content</div>
      </CustomerProtectedRoute>
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith(
        "/auth/login?redirect=%2Forders"
      );
    });
  });

  test("khong chen redirect /auth/login khi nguoi dung chu dong dang xuat", async () => {
    const exp = Math.floor(Date.now() / 1000) + 3600;
    const token = makeJwt({ exp, role: "Customer", sub: "u1" });
    useAuthStore.setState({
      accessToken: token,
      refreshToken: "rt-1",
      user: {
        userUUID: "u1",
        username: "customer",
        role: "Customer",
      } as any,
    });

    const { unmount } = render(
      <CustomerProtectedRoute>
        <div>Orders content</div>
      </CustomerProtectedRoute>
    );

    expect(mockReplace).not.toHaveBeenCalled();

    act(() => {
      markVoluntaryLogout("/orders");
      useAuthStore.getState().logout();
    });

    await new Promise((r) => setTimeout(r, 20));
    expect(mockReplace).not.toHaveBeenCalled();

    // Sau khi unmount va mo lai /orders khi da dang xuat, van phai redirect ve login
    unmount();

    render(
      <CustomerProtectedRoute>
        <div>Orders content</div>
      </CustomerProtectedRoute>
    );

    await waitFor(() => {
      expect(mockReplace).toHaveBeenCalledWith(
        "/auth/login?redirect=%2Forders"
      );
    });
  });

  test("khong chen redirect /auth/login khi Staff bi logout de chuyen sang ADMIN_URL", async () => {
    const exp = Math.floor(Date.now() / 1000) + 3600;
    const staffToken = makeJwt({ exp, role: "Admin", sub: "a1" });
    const locationReplaceSpy = vi.fn();
    const originalLocation = window.location;
    Object.defineProperty(window, "location", {
      configurable: true,
      value: {
        ...originalLocation,
        search: "",
        replace: locationReplaceSpy,
      },
    });

    try {
      useAuthStore.setState({
        accessToken: staffToken,
        refreshToken: "rt-staff",
        user: {
          userUUID: "a1",
          username: "admin",
          role: "Admin",
        } as any,
      });

      render(
        <CustomerProtectedRoute>
          <div>Orders content</div>
        </CustomerProtectedRoute>
      );

      await waitFor(() => {
        expect(locationReplaceSpy).toHaveBeenCalledWith(
          expect.stringContaining("/auth/admin/login")
        );
      });
      await new Promise((r) => setTimeout(r, 20));
      expect(mockReplace).not.toHaveBeenCalled();
    } finally {
      Object.defineProperty(window, "location", {
        configurable: true,
        value: originalLocation,
      });
    }
  });
});
