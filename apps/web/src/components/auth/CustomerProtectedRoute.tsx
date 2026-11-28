"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import {
  canAccessStaffBackend,
  getUserRoles,
} from "@soldcars/shared/common/utils/roles";
import { getRolesFromToken, isTokenExpired } from "@soldcars/shared/services/decode";
import LoadingSpinner from "@soldcars/shared/components/common/LoadingSpinner";
import { useAuthBootstrapReady } from "@/components/providers/WebProviders";
import { useHydrated } from "@/hooks/useHydrated";
import {
  clearVoluntaryLogout,
  isAuthRedirectSuppressed,
  markStaffRedirect,
} from "@/lib/authTransition";
import { getAdminUrl } from "@/lib/navigation";

interface Props {
  children: ReactNode;
}

export default function CustomerProtectedRoute({ children }: Props) {
  const hydrated = useHydrated();
  const authReady = useAuthBootstrapReady();
  const [storeHydrated, setStoreHydrated] = useState(false);

  const accessToken = useAuthStore((s) => s.accessToken);
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (useAuthStore.persist.hasHydrated()) {
      setStoreHydrated(true);
      return;
    }
    const unsub = useAuthStore.persist.onFinishHydration(() => {
      setStoreHydrated(true);
    });
    return () => unsub();
  }, []);

  const ready = hydrated && storeHydrated && authReady;

  const isExpired = !accessToken || isTokenExpired(accessToken);
  const recoverable = isExpired && !!refreshToken;
  const unauthenticated = !user || (isExpired && !recoverable);

  const tokenRoles = getRolesFromToken(accessToken);
  const userRoles = tokenRoles.length > 0 ? tokenRoles : getUserRoles(user);
  const isStaffUser = !unauthenticated && canAccessStaffBackend(userRoles);

  useEffect(() => {
    return () => {
      clearVoluntaryLogout(pathname);
    };
  }, [pathname]);

  useEffect(() => {
    if (!ready) return;

    if (unauthenticated) {
      if (isAuthRedirectSuppressed(pathname)) {
        return;
      }
      if (accessToken && isExpired) logout();
      const search = typeof window !== "undefined" ? window.location.search : "";
      const target = `${pathname || "/"}${search}`;
      router.replace(`/auth/login?redirect=${encodeURIComponent(target)}`);
      return;
    }

    if (isStaffUser) {
      markStaffRedirect();
      logout();
      window.location.replace(getAdminUrl("/auth/admin/login"));
    }
  }, [ready, unauthenticated, isStaffUser, accessToken, isExpired, logout, pathname, router]);

  if (!ready || unauthenticated || isStaffUser) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return <>{children}</>;
}
