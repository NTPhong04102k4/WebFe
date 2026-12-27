import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthRole, AuthUser } from "@soldcars/shared/services/types/auth.types";
import { localPersistStorage } from "./persistStorage";
import { decodeToken } from "@soldcars/shared/common/utils/jwtDecode";
import { isStaffTierRole } from "@soldcars/shared/common/utils/roles";
import { clearAppQueryCache } from "@soldcars/shared/query/queryClient";
import {
  clearAuthSessionSideEffects,
  setGlobalAuthHeader,
} from "@soldcars/shared/services/api/authSession";

export type { AuthUser, AuthRole };

interface AuthState {
  /** QĐ-35: access token chỉ nằm trong bộ nhớ, không lưu localStorage. Refresh token nằm trong cookie HttpOnly. */
  accessToken: string | null;
  /**
   * Gợi ý "trình duyệt này đã đăng nhập": được lưu để lúc F5 biết cần gọi /auth/refresh-token
   * (cookie HttpOnly JS không đọc được). Không phải bí mật.
   */
  hasSession: boolean;
  user: AuthUser | null;
  setTokens: (access: string) => void;
  setUser: (user: AuthUser) => void;
  clearUser: () => void;
  logout: () => void;
  isAdmin: () => boolean;
  isSuperAdmin: () => boolean;
  isStaff: () => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      accessToken: null,
      hasSession: false,
      user: null,
      setTokens: (access) => {
        const decoded = decodeToken(access);
        setGlobalAuthHeader(access);
        set({
          accessToken: access,
          hasSession: true,
          ...(decoded ? { user: decoded } : {}),
        });
      },
      setUser: (user) => set({ user }),
      clearUser: () => set({ user: null }),
      logout: () => {
        clearAppQueryCache();
        set({ accessToken: null, hasSession: false, user: null });
        clearAuthSessionSideEffects();
      },
      isAdmin: () => ["Admin", "SuperAdmin"].includes(get().user?.role ?? ""),
      isSuperAdmin: () => get().user?.role === "SuperAdmin",
      // Mọi nhân viên nghiệp vụ/quản lý (Sales, ServiceAdvisor, Technician...), không chỉ role "Staff".
      isStaff: () => isStaffTierRole(get().user?.role),
    }),
    {
      name: "soldcars-auth",
      storage: localPersistStorage,
      /**
       * version 3 (QĐ-35): bỏ accessToken/refreshToken khỏi localStorage. Phiên cũ không có cookie refresh
       * nên phải đăng nhập lại một lần.
       */
      version: 3,
      migrate: () => ({ hasSession: false, user: null }),
      partialize: (state) => ({
        hasSession: state.hasSession,
        user: state.user,
      }),
    },
  ),
);
