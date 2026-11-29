import { ENV } from "@soldcars/shared/config/environment";

/**
 * Chặn open redirect: chỉ chấp nhận đường dẫn nội bộ bắt đầu bằng đúng một dấu "/".
 */
export function getSafeRedirectPath(
  raw: string | null | undefined,
  fallback = "/"
): string {
  if (!raw) return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.startsWith("/\\")) {
    return fallback;
  }
  return trimmed;
}

export function getAdminUrl(targetPath = "/auth/admin/login"): string {
  const base = ENV.ADMIN_URL.replace(/\/+$/, "");
  const normalizedPath = targetPath.startsWith("/") ? targetPath : `/${targetPath}`;
  return `${base}${normalizedPath}`;
}
