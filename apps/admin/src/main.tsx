import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import "./index.css";
import App from "./App";
import { AppProviders } from "@soldcars/shared/contexts/AppProviders";
import { getQueryClient } from "@soldcars/shared/query/queryClient";
import { subscribeToAppTheme } from "@soldcars/shared/stores/uiStore";
import { ErrorBoundary } from "@soldcars/shared/shared/components/ErrorBoundary";

subscribeToAppTheme();

// Khi deploy mới, chunk hash thay đổi → lazy import 404 → reload lấy index.html mới
window.addEventListener("vite:preloadError", () => window.location.reload());

const queryClient = getQueryClient();

ReactDOM.createRoot(document.getElementById("root") as HTMLElement).render(
  <React.StrictMode>
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <AppProviders>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </AppProviders>
      </QueryClientProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
