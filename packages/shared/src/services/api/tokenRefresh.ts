import axios from "axios";

import { API } from "@soldcars/shared/services/api/endpoints";
import { ENV } from "@soldcars/shared/config/environment";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import { setGlobalAuthHeader } from "@soldcars/shared/services/api/authSession";

const BASE_URL = ENV.API_URL ?? "https://web-7012.onrender.com";

/**
 * Promise refresh đang chạy — dùng chung cho mọi 401 xảy ra đồng thời để
 * tránh gọi /auth/refresh-token nhiều lần song song (backend rotate refresh
 * token: request thứ 2 trở đi sẽ nhận refreshToken đã bị revoke → fail giả).
 */
let inFlightRefresh: Promise<string> | null = null;

async function performRefresh(): Promise<string> {
  const refreshToken = useAuthStore.getState().refreshToken;
  if (!refreshToken) {
    throw new Error("No refresh token available");
  }

  // Dùng axios trần (không phải apiClient) để không đi qua lại chính interceptor này.
  const { data } = await axios.post(`${BASE_URL}${API.auth.refreshToken}`, {
    refreshToken,
  });

  const accessToken: string | undefined = data?.access_token ?? data?.accessToken;
  const newRefreshToken: string | undefined = data?.refresh_token ?? data?.refreshToken;

  if (!accessToken) {
    throw new Error("Refresh response missing access token");
  }

  useAuthStore.getState().setTokens(accessToken, newRefreshToken ?? refreshToken);
  setGlobalAuthHeader(accessToken);
  return accessToken;
}

/**
 * Refresh access token — dedupe mọi lời gọi đồng thời vào 1 request thật.
 * Reject khi không có refresh token hoặc backend từ chối (refresh token hết hạn/đã revoke).
 */
export function refreshAccessToken(): Promise<string> {
  if (!inFlightRefresh) {
    inFlightRefresh = performRefresh().finally(() => {
      inFlightRefresh = null;
    });
  }
  return inFlightRefresh;
}
