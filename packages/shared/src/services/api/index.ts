import axios, {
  AxiosInstance,
  AxiosResponse,
  InternalAxiosRequestConfig,
} from "axios";

import { ENV } from "../../config/environment";
import { API } from "./endpoints";
import { logger } from "@soldcars/shared/common/utils/logger";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import { isTokenExpired } from "@soldcars/shared/services/decode";
import { notify } from "@ntphong04102k4/core-sdk";
import { registerAuthHeaderCleanup } from "@soldcars/shared/services/api/authSession";
import { refreshAccessToken } from "@soldcars/shared/services/api/tokenRefresh";

const API_BASE_URL = ENV.API_URL;

// Endpoint không cần (và không nên) kích hoạt cơ chế refresh-token khi trả 401 —
// 401 ở đây nghĩa là sai thông tin đăng nhập / refresh token không hợp lệ, không phải access token hết hạn.
const AUTH_ENDPOINTS_NO_REFRESH = [
  API.auth.login,
  API.auth.adminLogin,
  API.auth.refreshToken,
  API.auth.register,
  API.auth.verifyOtp,
  API.auth.resendOtp,
  API.auth.forgotPassword,
  API.auth.resetPassword,
];

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
  // ASP.NET Core array model binding expects repeated keys (key=1&key=2),
  // not axios's "key[]=1&key[]=2" format (indexes: null -> repeated keys).
  paramsSerializer: { indexes: null },
  // QĐ-35: gửi/nhận cookie refresh HttpOnly (Path=/auth) ở login, admin login, verify-otp, logout.
  withCredentials: true,
});

registerAuthHeaderCleanup(() => {
  delete apiClient.defaults.headers.common.Authorization;
  delete apiClient.defaults.headers.common.authorization;
});

apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      logger.log("Bearer token attached:", config.url);
    } else {
      delete config.headers.Authorization;
      delete config.headers.authorization;
      logger.warn("No auth token in store for:", config.url);
    }

    if (config.data instanceof FormData) {
      delete config.headers["Content-Type"];
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

apiClient.interceptors.response.use(
  (response: AxiosResponse) => {
    const d = response.data;
    if (d && typeof d === "object") {
      // suppressErrorHandling: true → caller handles success/error branching manually
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const suppress = (response.config as any).suppressErrorHandling === true;
      if (!suppress && d.success === false && d.message) {
        notify.error(d.message);
        return Promise.reject(new Error(d.message));
      }
    }
    return response;
  },
  async (error) => {
    const original = error.config as RetryableRequestConfig | undefined;
    const status = error.response?.status;

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const suppress = (error.config as any)?.suppressErrorHandling === true;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const suppressToast = (error.config as any)?.suppressErrorToast === true;

    const isAuthEndpoint = original?.url
      ? AUTH_ENDPOINTS_NO_REFRESH.some((path) => original.url?.includes(path))
      : false;

    if (status === 401 && original && !original._retry && !isAuthEndpoint) {
      original._retry = true;
      const accessToken = useAuthStore.getState().accessToken;
      const hasSession = useAuthStore.getState().hasSession;

      // Token còn hạn nhưng endpoint vẫn từ chối (thiếu quyền/claim) — không phải do hết hạn, không refresh.
      const tokenLooksExpired = !accessToken || isTokenExpired(accessToken);

      if (tokenLooksExpired && hasSession) {
        try {
          const newAccessToken = await refreshAccessToken();
          original.headers = original.headers ?? {};
          original.headers.Authorization = `Bearer ${newAccessToken}`;
          return apiClient(original);
        } catch {
          if (typeof window !== "undefined") {
            const currentPath = window.location.pathname;
            window.dispatchEvent(
              new CustomEvent("auth:unauthorized", {
                detail: { status, path: currentPath },
              }),
            );
          }
          return Promise.reject(error);
        }
      }

      if (tokenLooksExpired && !hasSession) {
        if (typeof window !== "undefined") {
          const currentPath = window.location.pathname;
          if (
            currentPath !== "/auth/login" &&
            currentPath !== "/login" &&
            currentPath !== "/auth/signin" &&
            currentPath !== "/auth/signUp"
          ) {
            window.dispatchEvent(
              new CustomEvent("auth:unauthorized", {
                detail: { status, path: currentPath },
              }),
            );
          }
        }
        return Promise.reject(error);
      }
    }

    if (error.response) {
      const errData = error.response.data;
      const serverMessage =
        errData && typeof errData === "object" && errData.success === false
          ? (errData.message as string | undefined)
          : undefined;

      if (serverMessage && !suppress && !suppressToast) {
        notify.error(serverMessage);
      }
    }

    return Promise.reject(error);
  },
);

export default apiClient;
