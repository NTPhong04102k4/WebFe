import apiClient from "../..";
import { API } from "../../endpoints";
import type { OperationResult } from "@soldcars/shared/services/types/common.types";
import type { ApiRequestOptions } from "../../requestOptions";
import { withSignal } from "../../requestOptions";

/** Một dòng nhật ký thay đổi dữ liệu (audit.system_logs). */
export interface AuditLogEntry {
  logID: number;
  tableName: string;
  operation: "INSERT" | "UPDATE" | "DELETE" | string;
  recordID: string;
  /** JSON: các cột bị đổi (UPDATE), toàn bộ (DELETE), null (INSERT). */
  oldValues?: string | null;
  /** JSON: các cột bị đổi (UPDATE), toàn bộ (INSERT), null (DELETE). */
  newValues?: string | null;
  /** "{Role}:{username}", "system" (job nền) hoặc "anonymous". */
  changedBy: string;
  changeDate: string;
  ipAddress?: string | null;
}

export interface UserActivityEntry {
  activityID: number;
  userID?: string | null;
  username?: string | null;
  activityType: string;
  resourceType?: string | null;
  resourceID?: string | null;
  description?: string | null;
  ipAddress?: string | null;
  createdDate: string;
}

export interface AuditLogQuery {
  table?: string;
  operation?: string;
  changedBy?: string;
  recordId?: string;
  from?: string;
  to?: string;
  page: number;
  pageSize: number;
}

export interface UserActivityQuery {
  activityType?: string;
  userId?: string;
  from?: string;
  to?: string;
  page: number;
  pageSize: number;
}

export interface Paged<T> {
  data: T[];
  totalCount: number;
}

const clean = <T extends object>(q: T) =>
  Object.fromEntries(Object.entries(q).filter(([, v]) => v !== undefined && v !== ""));

export const auditApi = {
  logs: async (query: AuditLogQuery, options?: ApiRequestOptions) => {
    const res = await apiClient.get<Paged<AuditLogEntry>>(API.audit.logs, withSignal({ params: clean(query) }, options));
    return res.data;
  },
  tables: async (options?: ApiRequestOptions) => {
    const res = await apiClient.get<OperationResult<string[]>>(API.audit.tables, withSignal({}, options));
    return res.data.data ?? [];
  },
  activities: async (query: UserActivityQuery, options?: ApiRequestOptions) => {
    const res = await apiClient.get<Paged<UserActivityEntry>>(API.audit.activities, withSignal({ params: clean(query) }, options));
    return res.data;
  },
};
