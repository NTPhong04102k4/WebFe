type AuthTransitionState =
  | { mode: "idle" }
  | { mode: "voluntary-logout"; fromPathname: string }
  | { mode: "staff-redirect" };

let state: AuthTransitionState = { mode: "idle" };

/**
 * Đánh dấu người dùng vừa chủ động đăng xuất tại `fromPathname` để
 * `CustomerProtectedRoute` đang mount tại đường dẫn đó không chen
 * `router.replace("/auth/login?redirect=...")` đè lên `router.push("/")`.
 */
export function markVoluntaryLogout(fromPathname: string): void {
  state = { mode: "voluntary-logout", fromPathname };
}

/**
 * Đánh dấu đang đăng xuất phiên Staff/Admin để chuyển sang cổng Admin (`ADMIN_URL`)
 * nhằm ngăn `CustomerProtectedRoute` chen `router.replace("/auth/login?...")`.
 */
export function markStaffRedirect(): void {
  state = { mode: "staff-redirect" };
}

/**
 * Kiểm tra `CustomerProtectedRoute` tại `currentPathname` có nên bỏ qua redirect sang `/auth/login` không.
 * Nếu cờ `voluntary-logout` thuộc trang khác (ví dụ đăng xuất ở `/` rồi sau đó mở `/orders`),
 * tự động reset về `idle` và trả về `false`.
 */
export function isAuthRedirectSuppressed(
  currentPathname: string | null
): boolean {
  if (state.mode === "staff-redirect") {
    return true;
  }
  if (state.mode === "voluntary-logout") {
    if (currentPathname && state.fromPathname === currentPathname) {
      return true;
    }
    state = { mode: "idle" };
    return false;
  }
  return false;
}

export function clearVoluntaryLogout(fromPathname?: string | null): void {
  if (state.mode !== "voluntary-logout") return;
  if (!fromPathname || state.fromPathname === fromPathname) {
    state = { mode: "idle" };
  }
}

export function clearVoluntaryLogoutIfDifferent(currentPathname: string): void {
  if (
    state.mode === "voluntary-logout" &&
    state.fromPathname !== currentPathname
  ) {
    state = { mode: "idle" };
  }
}

export function resetAuthTransition(): void {
  state = { mode: "idle" };
}
