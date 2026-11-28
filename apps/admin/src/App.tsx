import { useEffect } from "react";
import { Toaster } from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import AppRouter from "@/router";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import { useAuthBootstrap } from "@soldcars/shared/hooks/useAuthBootstrap";
import LoadingSpinner from "@soldcars/shared/components/common/LoadingSpinner";

export default function App() {
  const navigate = useNavigate();
  const logout = useAuthStore((state) => state.logout);
  const authReady = useAuthBootstrap();

  useEffect(() => {
    const handler = () => {
      logout();
      navigate("/auth/admin/login", { replace: true });
    };
    window.addEventListener("auth:unauthorized", handler);
    return () => window.removeEventListener("auth:unauthorized", handler);
  }, [logout, navigate]);

  if (!authReady) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <>
      <AppRouter />
      <Toaster position="top-right" />
    </>
  );
}
