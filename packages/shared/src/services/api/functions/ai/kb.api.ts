import apiClient from "../..";
import { API } from "../../endpoints";
import type { OperationResult } from "@soldcars/shared/services/types/common.types";
import type { ApiRequestOptions } from "../../requestOptions";
import { withSignal } from "../../requestOptions";

/** Một tài liệu trong kho tri thức của trợ lý AI (aibot.knowledge_base). */
export interface KnowledgeBaseDocument {
  documentID: number;
  documentType: string;
  category?: string | null;
  title: string;
  content: string;
  /** Chuỗi JSON mảng từ khoá, ví dụ ["huỷ đơn","hoàn tiền"]. */
  keywords?: string | null;
  language: string;
  isActive: boolean;
  createdDate?: string;
  updatedDate?: string;
}

/** Body tạo/sửa. Content ≤ 10.000 ký tự, keywords ≤ 1.000 ký tự. */
export interface KnowledgeBaseInput {
  documentType: string;
  category?: string | null;
  title: string;
  content: string;
  keywords?: string | null;
  language?: string;
}

/** GET /ai/kb trả { data: [...] } (không có success); POST/PUT trả OperationResult. Bóc data ở cả hai dạng. */
function unwrapList<T>(payload: T[] | { data?: T[] } | null | undefined): T[] {
  if (Array.isArray(payload)) return payload;
  return Array.isArray(payload?.data) ? payload.data : [];
}

export const knowledgeBaseApi = {
  /** GET /ai/kb — công khai, chỉ tài liệu đang bật. */
  list: async (options?: ApiRequestOptions) => {
    const res = await apiClient.get<KnowledgeBaseDocument[] | { data?: KnowledgeBaseDocument[] }>(
      API.ai.kb,
      withSignal({}, options)
    );
    return unwrapList(res.data);
  },
  /** POST /ai/kb — Admin/SuperAdmin */
  create: async (body: KnowledgeBaseInput) => {
    const res = await apiClient.post<OperationResult<KnowledgeBaseDocument>>(API.ai.kb, body);
    return res.data;
  },
  /** PUT /ai/kb/{id} — Admin/SuperAdmin */
  update: async (id: number, body: KnowledgeBaseInput) => {
    const res = await apiClient.put<OperationResult<KnowledgeBaseDocument>>(API.ai.kbItem(id), body);
    return res.data;
  },
  /** DELETE /ai/kb/{id} — Admin/SuperAdmin (tắt tài liệu) */
  remove: async (id: number) => {
    const res = await apiClient.delete<OperationResult>(API.ai.kbItem(id));
    return res.data;
  },
};
