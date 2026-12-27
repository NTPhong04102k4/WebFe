import axios from "axios";

import { API } from "@soldcars/shared/services/api/endpoints";
import { ENV } from "@soldcars/shared/config/environment";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import { setGlobalAuthHeader } from "@soldcars/shared/services/api/authSession";

const BASE_URL = ENV.API_URL ?? "https://web-7012.onrender.com";

/** Tab khác vừa xoay cùng refresh token (backend trả RefreshTokenRace): chờ cookie mới rồi thử lại một lần. */
const RACE_RETRY_DELAY_MS = 400;

/**
 * Promise refresh đang chạy — dùng chung cho mọi 401 xảy ra đồng thời trong cùng tab để
 * tránh gọi /auth/refresh-token nhiều lần song song (backend xoay refresh token).
 */
let inFlightRefresh: Promise<string> | null = null;

function errorCodeOf(error: unknown): string | undefined {
  const data = (error as { response?: { data?: { errorCode?: string } } })?.response?.data;
  return data?.errorCode;
}

/**
 * QĐ-35: refresh token nằm trong cookie HttpOnly `sc_rt` (Path=/auth) do backend đặt;
 * JS không đọc được nên chỉ cần gửi kèm cookie (`withCredentials`).
 */
async function postRefresh(): Promise<string> {
  // Dùng axios trần (không phải apiClient) để không đi qua lại chính interceptor này.
  const { data } = await axios.post(`${BASE_URL}${API.auth.refreshToken}`, {}, { withCredentials: true });
  const accessToken: string | undefined = data?.access_token ?? data?.accessToken;
  if (!accessToken) {
    throw new Error("Refresh response missing access token");
  }
  return accessToken;
}

async function performRefresh(): Promise<string> {
  let accessToken: string;
  try {
    accessToken = await postRefresh();
  } catch (error) {
    if (errorCodeOf(error) !== "RefreshTokenRace") throw error;
    await new Promise((resolve) => setTimeout(resolve, RACE_RETRY_DELAY_MS));
    accessToken = await postRefresh();
  }

  useAuthStore.getState().setTokens(accessToken);
  setGlobalAuthHeader(accessToken);
  return accessToken;
}

/**
 * Refresh access token — dedupe mọi lời gọi đồng thời vào 1 request thật.
 * Reject khi không còn phiên (cookie hết hạn, đã thu hồi, hoặc bị phát hiện dùng lại).
 */
export function refreshAccessToken(): Promise<string> {
  if (!inFlightRefresh) {
    inFlightRefresh = performRefresh().finally(() => {
      inFlightRefresh = null;
    });
  }
  return inFlightRefresh;
}
