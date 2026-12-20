export const NETWORK_ERROR_MESSAGE =
  "Không kết nối được máy chủ. Vui lòng thử lại sau.";

interface ErrorLike {
  code?: unknown;
  message?: unknown;
  isAxiosError?: unknown;
  response?: {
    data?: {
      message?: unknown;
    };
  };
}

export function toFriendlyErrorMessage(
  error: unknown,
  fallback: string,
): string {
  const safeFallback =
    typeof fallback === "string" && fallback.trim().length > 0
      ? fallback
      : NETWORK_ERROR_MESSAGE;

  if (error && typeof error === "object") {
    const err = error as ErrorLike;

    if (err.response !== undefined) {
      const serverMessage = err.response?.data?.message;
      if (
        typeof serverMessage === "string" &&
        serverMessage.trim().length > 0 &&
        serverMessage.trim() !== "Network Error"
      ) {
        return serverMessage.trim();
      }
      return safeFallback;
    }

    if (
      err.code === "ERR_NETWORK" ||
      err.code === "ECONNABORTED" ||
      err.message === "Network Error" ||
      err.isAxiosError === true
    ) {
      return NETWORK_ERROR_MESSAGE;
    }
  }

  return safeFallback;
}
