import { useEffect, useState } from "react";

import { useAuthStore } from "@soldcars/shared/stores/authStore";
import { refreshAccessToken } from "@soldcars/shared/services/api/tokenRefresh";

/**
 * Chạy 1 lần khi app khởi động (QĐ-35): access token chỉ ở trong bộ nhớ nên mỗi lần mở / F5 đều mất.
 * Nếu trình duyệt từng đăng nhập (`hasSession`), gọi /auth/refresh-token (cookie HttpOnly tự gửi kèm)
 * để lấy access token mới trước khi render route được bảo vệ. Thất bại → đăng xuất cục bộ.
 *
 * Trả về `false` trong lúc đang khôi phục phiên (render loading), `true` khi đã sẵn sàng render.
 */
export function useAuthBootstrap(): boolean {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const run = () => {
      const { accessToken, hasSession, logout } = useAuthStore.getState();
      if (accessToken || !hasSession) {
        if (!cancelled) setReady(true);
        return;
      }
      refreshAccessToken()
        .catch(() => logout())
        .finally(() => {
          if (!cancelled) setReady(true);
        });
    };

    // Đợi persist nạp xong `hasSession` từ localStorage, nếu không sẽ tưởng là chưa đăng nhập.
    if (useAuthStore.persist.hasHydrated()) {
      run();
    } else {
      const unsub = useAuthStore.persist.onFinishHydration(() => {
        unsub();
        run();
      });
    }

    return () => {
      cancelled = true;
    };
  }, []);

  return ready;
}
