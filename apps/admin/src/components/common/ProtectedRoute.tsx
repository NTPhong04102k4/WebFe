import { Navigate, useNavigate } from "react-router-dom";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import {
  canAccessStaffBackend,
  getUserRoles,
  normalizeRoles,
} from "@soldcars/shared/common/utils/roles";
import { getRolesFromToken, isTokenExpired } from "@soldcars/shared/services/decode";
import { ENV } from "@soldcars/shared/config/environment";

interface Props {
  children: React.ReactNode;
  roles?: string[];
  redirectTo?: string;
}

function ForbiddenAdminScreen() {
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();
  const webUrl = ENV.WEB_URL.replace(/\/+$/, "");

  const handleLogout = () => {
    logout();
    navigate("/auth/admin/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 dark:bg-slate-900">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-lg dark:border-slate-700 dark:bg-slate-800">
        <h1 className="text-xl font-bold text-slate-900 dark:text-slate-100">
          Không có quyền truy cập
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Tài khoản hiện tại không có quyền vào khu vực quản trị. Vui lòng đăng
          xuất để đăng nhập tài khoản quản trị hoặc quay về trang khách hàng.
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
          >
            Đăng xuất
          </button>
          <a
            href={webUrl}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Về trang khách hàng
          </a>
        </div>
      </div>
    </div>
  );
}

export default function ProtectedRoute({
  children,
  roles,
  redirectTo = "/auth/admin/login",
}: Props) {
  const accessToken = useAuthStore((s) => s.accessToken);
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const isExpired = !accessToken || isTokenExpired(accessToken);
  const recoverable = isExpired && !!refreshToken;

  if (!user || (isExpired && !recoverable)) {
    if (accessToken && isExpired) logout();
    return <Navigate to={redirectTo} replace />;
  }

  const tokenRoles = getRolesFromToken(accessToken);
  const userRoles = tokenRoles.length > 0 ? tokenRoles : getUserRoles(user);
  const normalizedUserRoles = normalizeRoles(userRoles);

  // User đã đăng nhập nhưng không có quyền staff (Customer) -> không redirect loop
  if (!canAccessStaffBackend(userRoles)) {
    return <ForbiddenAdminScreen />;
  }

  if (roles) {
    const allowedRoles = normalizeRoles(roles);
    const allowed = normalizedUserRoles.some((role) =>
      allowedRoles.includes(role)
    );
    if (!allowed) return <Navigate to="/admin/dashboard" replace />;
  }

  return <>{children}</>;
}
