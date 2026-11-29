import { act, render, screen, waitFor } from "@testing-library/react";
import {
  HydrationBoundary,
  QueryClientProvider,
  dehydrate,
  useQuery,
} from "@tanstack/react-query";
import { beforeEach, describe, expect, test, vi } from "vitest";
import { createAppQueryClient } from "@soldcars/shared/query/queryClient";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import { useAuthRevalidateSeededQueries } from "./useAuthRevalidateSeededQueries";

let mockAuthReady = true;

vi.mock("@/components/providers/WebProviders", () => ({
  useAuthBootstrapReady: () => mockAuthReady,
}));

const TEST_KEY = ["cars", "detail", 1] as const;

function SeededConsumer({
  queryFn,
  seedVersion,
}: {
  queryFn: () => Promise<{ label: string }>;
  seedVersion?: number;
}) {
  useAuthRevalidateSeededQueries([TEST_KEY], seedVersion);
  const { data } = useQuery({
    queryKey: TEST_KEY,
    queryFn,
    staleTime: 5 * 60_000,
  });

  return <div data-testid="value">{data?.label ?? "empty"}</div>;
}

function makeDehydratedState(label: string, updatedAt: number) {
  const serverQc = createAppQueryClient();
  serverQc.setQueryData(TEST_KEY, { label }, { updatedAt });
  return dehydrate(serverQc);
}

describe("useAuthRevalidateSeededQueries", () => {
  beforeEach(() => {
    mockAuthReady = true;
    useAuthStore.setState({
      accessToken: null,
      refreshToken: null,
      user: null,
    });
  });

  test("khong invalidate/refetch khi chua dang nhap (khong co token)", async () => {
    const qc = createAppQueryClient();
    qc.setDefaultOptions({ queries: { retry: false } });
    const queryFn = vi.fn().mockResolvedValue({ label: "member-data" });
    const dehydrated = makeDehydratedState("anon-data", Date.now());

    render(
      <QueryClientProvider client={qc}>
        <HydrationBoundary state={dehydrated}>
          <SeededConsumer queryFn={queryFn} seedVersion={1} />
        </HydrationBoundary>
      </QueryClientProvider>
    );

    expect(screen.getByTestId("value").textContent).toBe("anon-data");
    await new Promise((r) => setTimeout(r, 20));
    expect(queryFn).not.toHaveBeenCalled();
    expect(screen.getByTestId("value").textContent).toBe("anon-data");
  });

  test("invalidate va refetch bang token khi da dang nhap va auth bootstrap xong", async () => {
    useAuthStore.setState({ accessToken: "valid-token" });
    const qc = createAppQueryClient();
    qc.setDefaultOptions({ queries: { retry: false } });
    const queryFn = vi.fn().mockResolvedValue({ label: "member-data" });
    const dehydrated = makeDehydratedState("anon-data", Date.now());

    render(
      <QueryClientProvider client={qc}>
        <HydrationBoundary state={dehydrated}>
          <SeededConsumer queryFn={queryFn} seedVersion={1} />
        </HydrationBoundary>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("value").textContent).toBe("member-data");
    });
    expect(queryFn).toHaveBeenCalledTimes(1);
  });

  test("doi authBootstrapReady truoc khi refetch", async () => {
    mockAuthReady = false;
    useAuthStore.setState({ accessToken: "expired-token" });
    const qc = createAppQueryClient();
    qc.setDefaultOptions({ queries: { retry: false } });
    const queryFn = vi.fn().mockResolvedValue({ label: "member-after-refresh" });
    const dehydrated = makeDehydratedState("anon-data", Date.now());

    const { rerender } = render(
      <QueryClientProvider client={qc}>
        <HydrationBoundary state={dehydrated}>
          <SeededConsumer queryFn={queryFn} seedVersion={1} />
        </HydrationBoundary>
      </QueryClientProvider>
    );

    await new Promise((r) => setTimeout(r, 20));
    expect(queryFn).not.toHaveBeenCalled();
    expect(screen.getByTestId("value").textContent).toBe("anon-data");

    act(() => {
      mockAuthReady = true;
      useAuthStore.setState({ accessToken: "refreshed-token" });
      rerender(
        <QueryClientProvider client={qc}>
          <HydrationBoundary state={dehydrated}>
            <SeededConsumer queryFn={queryFn} seedVersion={1} />
          </HydrationBoundary>
        </QueryClientProvider>
      );
    });

    await waitFor(() => {
      expect(screen.getByTestId("value").textContent).toBe(
        "member-after-refresh"
      );
    });
    expect(queryFn).toHaveBeenCalledTimes(1);
  });

  test("giu du lieu member sau khi HydrationBoundary ghi de bang du lieu an danh moi hon", async () => {
    useAuthStore.setState({ accessToken: "valid-token" });
    const qc = createAppQueryClient();
    qc.setDefaultOptions({ queries: { retry: false } });
    const now = Date.now();
    // Gia lap cache da co du lieu member truoc do
    qc.setQueryData(TEST_KEY, { label: "member-v1" }, { updatedAt: now - 1000 });

    const queryFn = vi.fn().mockResolvedValue({ label: "member-v2" });
    // HydrationBoundary mang du lieu an danh moi hon (updatedAt lon hon cache)
    const newerAnonState = makeDehydratedState("anon-newer", now + 5000);

    render(
      <QueryClientProvider client={qc}>
        <HydrationBoundary state={newerAnonState}>
          <SeededConsumer queryFn={queryFn} seedVersion={now + 5000} />
        </HydrationBoundary>
      </QueryClientProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId("value").textContent).toBe("member-v2");
    });
    expect(queryFn).toHaveBeenCalledTimes(1);
  });
});
