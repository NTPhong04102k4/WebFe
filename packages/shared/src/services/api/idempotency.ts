import type { AxiosRequestConfig, AxiosResponse } from "axios";

import apiClient from ".";

/** QĐ-05 C1 / E-40: header server dùng để chống tạo trùng POST của xưởng. */
export const IDEMPOTENCY_HEADER = "Idempotency-Key";

export function newIdempotencyKey(): string {
  const c = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (c?.randomUUID) return c.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
}

/** Khoá đang chờ: cùng thao tác (URL + nội dung) chưa nhận được phản hồi nào từ server. */
const pending = new Map<string, string>();

function stable(value: unknown): string {
  if (value === null || typeof value !== "object") return JSON.stringify(value) ?? "";
  if (Array.isArray(value)) return `[${value.map(stable).join(",")}]`;
  const obj = value as Record<string, unknown>;
  return `{${Object.keys(obj).sort().map((k) => `${JSON.stringify(k)}:${stable(obj[k])}`).join(",")}}`;
}

/** Chữ ký thao tác: URL + nội dung (khoá trong object được sắp xếp nên thứ tự trường không làm khác). */
export function actionSignature(url: string, body: unknown): string {
  return `${url}|${stable(body)}`;
}

/**
 * Khoá cho một thao tác. Cùng chữ ký và lần trước chưa có phản hồi (mất mạng giữa chừng) → dùng lại khoá cũ,
 * để server trả lại kết quả lần đầu thay vì tạo bản ghi thứ hai.
 */
export function idempotencyKeyFor(signature: string): string {
  let key = pending.get(signature);
  if (!key) {
    key = newIdempotencyKey();
    pending.set(signature, key);
  }
  return key;
}

/** Đã có phản hồi từ server (thành công hay lỗi): thao tác kết thúc, lần bấm sau là thao tác mới. */
export function settleIdempotency(signature: string): void {
  pending.delete(signature);
}

/** Mất mạng (không có phản hồi) thì giữ khoá; có phản hồi thì bỏ. */
export function hasServerResponse(error: unknown): boolean {
  return !!(error as { response?: unknown })?.response;
}

/**
 * POST có Idempotency-Key. <paramref name="signature"/> mặc định là URL + nội dung JSON; FormData (ảnh) thì
 * truyền chữ ký riêng (ví dụ loại ảnh + tên, kích thước, thời điểm sửa file).
 */
export async function postIdempotent<T>(
  url: string,
  body: unknown,
  config?: AxiosRequestConfig,
  signature: string = actionSignature(url, body)
): Promise<AxiosResponse<T>> {
  const key = idempotencyKeyFor(signature);
  try {
    const res = await apiClient.post<T>(url, body, {
      ...config,
      headers: { ...(config?.headers as Record<string, string> | undefined), [IDEMPOTENCY_HEADER]: key },
    });
    settleIdempotency(signature);
    return res;
  } catch (error) {
    if (hasServerResponse(error)) settleIdempotency(signature);
    throw error;
  }
}
