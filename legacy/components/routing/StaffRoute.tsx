import React from "react";
import { Navigate } from "react-router-dom";

import { getRolesFromToken, isTokenExpired } from "src/services/decode";
import { canAccessStaffBackend } from "@/common/utils/roles";
import { useAuthStore } from "@/stores/authStore";

type Props = { children: React.ReactNode };

/**
 * Chỉ Admin / SuperAdmin / Staff. Role Technician (thợ) không vào được khu vực quản trị.
 */
export function StaffRoute({ children }: Props) {
  const token = useAuthStore((s) => s.accessToken);
  const refreshToken = useAuthStore((s) => s.refreshToken);

  const isExpired = !token || isTokenExpired(token);
  // Hết hạn nhưng còn refreshToken → để axios interceptor silent-refresh ở request kế tiếp.
  if (!token || (isExpired && !refreshToken)) {
    return <Navigate to="/auth/login" replace />;
  }

  const roles = getRolesFromToken(token);
  if (!canAccessStaffBackend(roles)) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
}
