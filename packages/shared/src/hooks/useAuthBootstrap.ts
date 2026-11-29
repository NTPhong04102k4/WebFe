import { useEffect, useState } from "react";

import { useAuthStore } from "@soldcars/shared/stores/authStore";
import { isTokenExpired } from "@soldcars/shared/services/decode";
import { refreshAccessToken } from "@soldcars/shared/services/api/tokenRefresh";

/**
 * Chạy 1 lần khi app khởi động: nếu accessToken (đọc từ persist storage) đã hết hạn
 * nhưng vẫn còn refreshToken hợp lệ, chủ động refresh trước khi render route được bảo vệ —
 * tránh việc user bị văng ra trang login mỗi khi mở lại app sau khi access token hết hạn.
 *
 * Trả về `false` trong lúc đang refresh (render loading), `true` khi đã sẵn sàng render.
 */
export function useAuthBootstrap(): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const { accessToken, refreshToken, logout } = useAuthStore.getState();

    if (!accessToken || !isTokenExpired(accessToken)) {
      setReady(true);
      return;
    }

    if (!refreshToken) {
      // Access token hết hạn và không có refresh token — không có gì để khôi phục.
      setReady(true);
      return;
    }

    refreshAccessToken()
      .catch(() => {
        logout();
      })
      .finally(() => setReady(true));
  }, []);

  return ready;
}
