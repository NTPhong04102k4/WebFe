export type ServerFetchResult<T> =
  | { status: "ok"; data: T }
  | { status: "not_found" }
  | { status: "error" };

const DEFAULT_API_BASE = "https://web-7012.onrender.com";

function getServerApiBaseUrl(): string {
  const runtimeUrl = process.env["VITE_API_BASE_URL"] ?? process.env.VITE_API_BASE_URL;
  return (runtimeUrl && runtimeUrl.trim() ? runtimeUrl : DEFAULT_API_BASE).replace(
    /\/+$/,
    ""
  );
}

export function unwrapOperationResult<T>(payload: unknown): T {
  if (
    payload &&
    typeof payload === "object" &&
    "success" in payload &&
    "data" in payload
  ) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export async function fetchServerJson<T>(
  endpointPath: string,
  params?: Record<string, string | number | boolean | undefined | null>
): Promise<ServerFetchResult<T>> {
  const base = getServerApiBaseUrl();
  const url = new URL(`${base}${endpointPath}`);

  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value === undefined || value === null || value === "") continue;
      url.searchParams.set(key, String(value));
    }
  }

  try {
    const response = await fetch(url.toString(), {
      headers: { Accept: "application/json" },
      next: { revalidate: 60 },
      signal: AbortSignal.timeout(8000),
    });

    if (response.status === 404) {
      return { status: "not_found" };
    }

    if (!response.ok) {
      return { status: "error" };
    }

    const json = (await response.json()) as T;
    return { status: "ok", data: json };
  } catch {
    return { status: "error" };
  }
}
