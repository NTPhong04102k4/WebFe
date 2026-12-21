import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  auditApi,
  type AuditLogQuery,
  type UserActivityQuery,
} from "@soldcars/shared/services/api/functions/audit/audit.api";

export const auditKeys = {
  all: ["audit"] as const,
  logs: (q: AuditLogQuery) => [...auditKeys.all, "logs", q] as const,
  tables: () => [...auditKeys.all, "tables"] as const,
  activities: (q: UserActivityQuery) => [...auditKeys.all, "activities", q] as const,
};

export function useAuditLogs(query: AuditLogQuery) {
  return useQuery({
    queryKey: auditKeys.logs(query),
    queryFn: ({ signal }) => auditApi.logs(query, { signal }),
    placeholderData: keepPreviousData,
  });
}

export function useAuditTables() {
  return useQuery({
    queryKey: auditKeys.tables(),
    queryFn: ({ signal }) => auditApi.tables({ signal }),
    staleTime: 5 * 60_000,
  });
}

export function useUserActivities(query: UserActivityQuery, enabled = true) {
  return useQuery({
    queryKey: auditKeys.activities(query),
    queryFn: ({ signal }) => auditApi.activities(query, { signal }),
    placeholderData: keepPreviousData,
    enabled,
  });
}
