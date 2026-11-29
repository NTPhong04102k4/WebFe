"use client";

import { createContext, useContext, useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";

import { AppProviders } from "@soldcars/shared/contexts/AppProviders";
import { getQueryClient } from "@soldcars/shared/query/queryClient";
import { subscribeToAppTheme } from "@soldcars/shared/stores/uiStore";
import { ErrorBoundary } from "@soldcars/shared/shared/components/ErrorBoundary";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import { useAuthBootstrap } from "@soldcars/shared/hooks/useAuthBootstrap";
import { useCartUserSync } from "@/hooks/useCartUserSync";
import { useFcmToken } from "@/hooks/useFcmToken";

const AuthBootstrapContext = createContext<boolean>(false);

export function useAuthBootstrapReady(): boolean {
  return useContext(AuthBootstrapContext);
}

function ClientEffects({ children }: { children: ReactNode }) {
  const router = useRouter();
  const logout = useAuthStore((s) => s.logout);
  const authReady = useAuthBootstrap();

  useCartUserSync();
  useFcmToken();

  useEffect(() => {
    return subscribeToAppTheme();
  }, []);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/firebase-messaging-sw.js")
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    const handler = () => {
      logout();
      const current = `${window.location.pathname}${window.location.search}`;
      if (current && !window.location.pathname.startsWith("/auth/")) {
        router.replace(`/auth/login?redirect=${encodeURIComponent(current)}`);
      } else {
        router.replace("/auth/login");
      }
    };
    window.addEventListener("auth:unauthorized", handler);
    return () => window.removeEventListener("auth:unauthorized", handler);
  }, [logout, router]);

  return (
    <AuthBootstrapContext.Provider value={authReady}>
      {children}
      <Toaster position="top-right" />
    </AuthBootstrapContext.Provider>
  );
}

export function WebProviders({ children }: { children: ReactNode }) {
  const queryClient = getQueryClient();

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AppProviders>
          <ClientEffects>{children}</ClientEffects>
        </AppProviders>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
