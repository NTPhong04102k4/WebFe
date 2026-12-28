import { useEffect } from "react";
import { HubConnectionBuilder, LogLevel } from "@microsoft/signalr";
import { useQueryClient } from "@tanstack/react-query";
import { notify } from "@ntphong04102k4/core-sdk";

import { useAuthStore } from "@soldcars/shared/stores/authStore";
import { ENV } from "@soldcars/shared/config/environment";
import { staffNotificationKeys } from "@soldcars/shared/query/staff-notification/useStaffNotificationQueries";
import type { StaffNotificationPush } from "@soldcars/shared/services/api/functions/staffNotification/staffNotification.types";

const HUB_URL = `${ENV.API_URL ?? "https://web-7012.onrender.com"}/chathub`;

/**
 * QĐ-45: nghe sự kiện "StaffNotification" trên ChatHub (phòng riêng staff_{id}) ở mọi trang admin,
 * làm mới chuông và hiện toast. Mất kết nối thì chuông vẫn tự hỏi lại mỗi 60 giây.
 */
export function useStaffNotificationHub(enabled: boolean) {
  const qc = useQueryClient();
  const accessToken = useAuthStore((s) => s.accessToken);

  useEffect(() => {
    if (!enabled || !accessToken) return;
    let disposed = false;
    const connection = new HubConnectionBuilder()
      .withUrl(HUB_URL, { accessTokenFactory: () => useAuthStore.getState().accessToken ?? accessToken })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
      .configureLogging(LogLevel.Warning)
      .build();

    connection.on("StaffNotification", (data: StaffNotificationPush) => {
      qc.invalidateQueries({ queryKey: staffNotificationKeys.all });
      notify.info(data.body ? `${data.title}: ${data.body}` : data.title);
    });

    connection.start().catch(() => {
      // Không kết nối được thì vẫn còn hỏi lại định kỳ; không làm phiền người dùng
    });

    return () => {
      disposed = true;
      void connection.stop();
      void disposed;
    };
  }, [enabled, accessToken, qc]);
}
