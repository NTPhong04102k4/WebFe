"use client";

import { useEffect, useRef } from "react";
import { hashKey, useQueryClient, type QueryKey } from "@tanstack/react-query";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import { useAuthBootstrapReady } from "@/components/providers/WebProviders";

/**
 * Revalidate các query được seed ẩn danh từ Server Component (`HydrationBoundary`)
 * khi người dùng đã đăng nhập, sau khi auth bootstrap hoàn tất.
 *
 * - Khách chưa đăng nhập (`!accessToken`): giữ nguyên dữ liệu SSR, không gọi lại thừa.
 * - Đợi `useAuthBootstrapReady()` để không gửi accessToken hết hạn lên endpoint AllowAnonymous.
 * - Dùng `queueMicrotask` để chạy SAU effect của `HydrationBoundary` cha (trong React,
 *   effect của component con chạy trước component cha; khi điều hướng client `<Link>`,
 *   `HydrationBoundary` có thể ghi đè cache bằng dữ liệu ẩn danh mới hơn trong effect của nó).
 */
export function useAuthRevalidateSeededQueries(
  queryKeys: readonly (QueryKey | null | undefined)[],
  seedVersion?: number | string
): void {
  const queryClient = useQueryClient();
  const authReady = useAuthBootstrapReady();
  const accessToken = useAuthStore((s) => s.accessToken);

  const validKeys = queryKeys.filter((k): k is QueryKey => Boolean(k));
  const keysSignature = validKeys.map((k) => hashKey(k)).join("|");
  const keysRef = useRef<QueryKey[]>(validKeys);
  keysRef.current = validKeys;

  useEffect(() => {
    if (!authReady || !accessToken || !keysSignature) {
      return;
    }

    let cancelled = false;
    const keysToInvalidate = keysRef.current;

    queueMicrotask(() => {
      if (cancelled) return;
      for (const queryKey of keysToInvalidate) {
        void queryClient.invalidateQueries({
          queryKey,
          exact: true,
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [authReady, accessToken, keysSignature, seedVersion, queryClient]);
}
