import { Fragment, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, RotateCcw, ScrollText } from "lucide-react";
import { Input, Loading, Select, type SelectOption } from "@ntphong04102k4/core-sdk";
import { useAuditLogs, useAuditTables, useUserActivities } from "@soldcars/shared/query/audit/useAuditLogs";
import type { AuditLogEntry } from "@soldcars/shared/services/api/functions/audit/audit.api";

const PAGE_SIZE = 20;

const OPERATION_OPTIONS: SelectOption[] = [
  { value: "INSERT", label: "Thêm mới" },
  { value: "UPDATE", label: "Sửa" },
  { value: "DELETE", label: "Xoá" },
];

const OPERATION_STYLE: Record<string, string> = {
  INSERT: "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300",
  UPDATE: "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300",
  DELETE: "bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300",
};
const OPERATION_LABEL: Record<string, string> = { INSERT: "Thêm", UPDATE: "Sửa", DELETE: "Xoá" };

const fmtDateTime = (v: string) =>
  new Date(v).toLocaleString("vi-VN", { dateStyle: "short", timeStyle: "medium" });

function parseJson(raw?: string | null): Record<string, unknown> {
  if (!raw) return {};
  try {
    const v = JSON.parse(raw);
    return v && typeof v === "object" ? (v as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

const show = (v: unknown) => (v === undefined ? "" : v === null ? "null" : typeof v === "object" ? JSON.stringify(v) : String(v));

/** Bảng so sánh song song: mỗi cột dữ liệu một dòng, giá trị cũ bên trái, mới bên phải. */
function ValueDiff({ entry }: { entry: AuditLogEntry }) {
  const oldV = parseJson(entry.oldValues);
  const newV = parseJson(entry.newValues);
  const keys = Array.from(new Set([...Object.keys(oldV), ...Object.keys(newV)])).sort();
  if (keys.length === 0) return <p className="text-xs text-slate-500">Không có dữ liệu chi tiết.</p>;
  return (
    <table className="w-full text-xs">
      <thead className="text-slate-500 dark:text-slate-400">
        <tr>
          <th className="w-48 px-2 py-1 text-left">Cột</th>
          <th className="px-2 py-1 text-left">Giá trị cũ</th>
          <th className="px-2 py-1 text-left">Giá trị mới</th>
        </tr>
      </thead>
      <tbody>
        {keys.map((k) => {
          const changed = show(oldV[k]) !== show(newV[k]);
          return (
            <tr key={k} className="border-t border-slate-100 align-top dark:border-slate-800">
              <td className="px-2 py-1 font-mono text-slate-600 dark:text-slate-300">{k}</td>
              <td className={`break-all px-2 py-1 ${changed && k in oldV ? "bg-red-50 text-red-800 dark:bg-red-900/30 dark:text-red-200" : "text-slate-600 dark:text-slate-300"}`}>{show(oldV[k])}</td>
              <td className={`break-all px-2 py-1 ${changed && k in newV ? "bg-green-50 text-green-800 dark:bg-green-900/30 dark:text-green-200" : "text-slate-600 dark:text-slate-300"}`}>{show(newV[k])}</td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function Pager({ page, totalPages, setPage }: { page: number; totalPages: number; setPage: (p: number) => void }) {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center justify-between text-sm">
      <span className="text-slate-500 dark:text-slate-400">Trang {page} / {totalPages}</span>
      <div className="flex gap-2">
        <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-40 dark:border-slate-600 dark:text-slate-200">
          <ChevronLeft className="h-4 w-4" /> Trước
        </button>
        <button type="button" disabled={page >= totalPages} onClick={() => setPage(page + 1)} className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 disabled:opacity-40 dark:border-slate-600 dark:text-slate-200">
          Sau <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

export default function AdminAuditLogsPage() {
  const [tab, setTab] = useState<"changes" | "activities">("changes");

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <ScrollText className="h-6 w-6 text-blue-500" />
        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">Nhật ký hệ thống</h1>
      </div>
      <div role="tablist" className="flex gap-1 border-b border-slate-200 dark:border-slate-700">
        {([
          ["changes", "Thay đổi dữ liệu"],
          ["activities", "Hoạt động người dùng"],
        ] as const).map(([key, label]) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium ${tab === key ? "border-blue-600 text-blue-700 dark:text-blue-300" : "border-transparent text-slate-500 hover:text-slate-700 dark:text-slate-400"}`}
          >
            {label}
          </button>
        ))}
      </div>
      {tab === "changes" ? <ChangesTab /> : <ActivitiesTab />}
    </div>
  );
}

function ChangesTab() {
  const [page, setPage] = useState(1);
  const [table, setTable] = useState("");
  const [operation, setOperation] = useState("");
  const [changedBy, setChangedBy] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [expanded, setExpanded] = useState<number | null>(null);

  const tablesQ = useAuditTables();
  const tableOptions: SelectOption[] = (tablesQ.data ?? []).map((t) => ({ value: t, label: t }));

  const { data, isLoading, isFetching } = useAuditLogs({
    table: table || undefined,
    operation: operation || undefined,
    changedBy: changedBy.trim() || undefined,
    from: from ? `${from}T00:00:00` : undefined,
    to: to ? `${to}T23:59:59` : undefined,
    page,
    pageSize: PAGE_SIZE,
  });
  const items = data?.data ?? [];
  const totalPages = Math.max(1, Math.ceil((data?.totalCount ?? 0) / PAGE_SIZE));
  const hasFilter = Boolean(table || operation || changedBy || from || to);
  const resetPage = <T,>(fn: (v: T) => void) => (v: T) => {
    fn(v);
    setPage(1);
  };

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500 dark:text-slate-400">
        Mọi thay đổi dữ liệu nghiệp vụ: ai đổi, lúc nào, cột nào từ giá trị gì sang giá trị gì. Mật khẩu, FCM token và CCCD được che.
      </p>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <Select options={tableOptions} placeholder="Tất cả bảng" value={table} onChange={(e) => resetPage(setTable)(e.target.value)} />
        <Select options={OPERATION_OPTIONS} placeholder="Mọi thao tác" value={operation} onChange={(e) => resetPage(setOperation)(e.target.value)} />
        <Input placeholder="Người thay đổi (vd: q7.sales1)" value={changedBy} onChange={(e) => resetPage(setChangedBy)(e.target.value)} aria-label="Người thay đổi" />
        <Input type="date" value={from} onChange={(e) => resetPage(setFrom)(e.target.value)} aria-label="Từ ngày" />
        <Input type="date" value={to} onChange={(e) => resetPage(setTo)(e.target.value)} aria-label="Đến ngày" />
      </div>
      {hasFilter && (
        <button
          type="button"
          onClick={() => { setTable(""); setOperation(""); setChangedBy(""); setFrom(""); setTo(""); setPage(1); }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Xoá lọc
        </button>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            <tr>
              <th className="px-3 py-2 text-left">Thời điểm</th>
              <th className="px-3 py-2 text-left">Người thay đổi</th>
              <th className="px-3 py-2 text-left">Thao tác</th>
              <th className="px-3 py-2 text-left">Bảng</th>
              <th className="px-3 py-2 text-left">Bản ghi</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr>
                <td colSpan={6} className="py-10 text-center"><Loading /></td>
              </tr>
            )}
            {!isLoading && items.length === 0 && (
              <tr>
                <td colSpan={6} className="py-10 text-center text-slate-500 dark:text-slate-400">Chưa có thay đổi nào khớp bộ lọc.</td>
              </tr>
            )}
            {items.map((e) => {
              const open = expanded === e.logID;
              return (
                <Fragment key={e.logID}>
                  <tr className="border-t border-slate-100 dark:border-slate-800">
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600 dark:text-slate-300">{fmtDateTime(e.changeDate)}</td>
                    <td className="px-3 py-2 font-medium text-slate-800 dark:text-slate-100">{e.changedBy}</td>
                    <td className="px-3 py-2">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${OPERATION_STYLE[e.operation] ?? ""}`}>{OPERATION_LABEL[e.operation] ?? e.operation}</span>
                    </td>
                    <td className="px-3 py-2 font-mono text-xs text-slate-600 dark:text-slate-300">{e.tableName}</td>
                    <td className="px-3 py-2 font-mono text-xs text-slate-600 dark:text-slate-300">{e.recordID}</td>
                    <td className="px-3 py-2 text-right">
                      <button
                        type="button"
                        onClick={() => setExpanded(open ? null : e.logID)}
                        aria-expanded={open}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2 py-1 text-xs text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />} Chi tiết
                      </button>
                    </td>
                  </tr>
                  {open && (
                    <tr className="bg-slate-50/60 dark:bg-slate-800/40">
                      <td colSpan={6} className="px-3 py-2">
                        <ValueDiff entry={e} />
                        {e.ipAddress && <p className="mt-1 text-xs text-slate-400">IP: {e.ipAddress}</p>}
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      {isFetching && !isLoading && <p className="text-xs text-slate-400">Đang cập nhật...</p>}
      <Pager page={page} totalPages={totalPages} setPage={setPage} />
    </div>
  );
}

function ActivitiesTab() {
  const [page, setPage] = useState(1);
  const [activityType, setActivityType] = useState("");
  const { data, isLoading } = useUserActivities({ activityType: activityType.trim() || undefined, page, pageSize: PAGE_SIZE });
  const items = data?.data ?? [];
  const totalPages = Math.max(1, Math.ceil((data?.totalCount ?? 0) / PAGE_SIZE));

  return (
    <div className="space-y-4">
      <div className="max-w-xs">
        <Input
          placeholder="Loại hoạt động (vd: CarInquiry)"
          value={activityType}
          onChange={(e) => { setActivityType(e.target.value); setPage(1); }}
          aria-label="Loại hoạt động"
        />
      </div>
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-400">
            <tr>
              <th className="px-3 py-2 text-left">Thời điểm</th>
              <th className="px-3 py-2 text-left">Người dùng</th>
              <th className="px-3 py-2 text-left">Hoạt động</th>
              <th className="px-3 py-2 text-left">Đối tượng</th>
            </tr>
          </thead>
          <tbody>
            {isLoading && (
              <tr><td colSpan={4} className="py-10 text-center"><Loading /></td></tr>
            )}
            {!isLoading && items.length === 0 && (
              <tr><td colSpan={4} className="py-10 text-center text-slate-500 dark:text-slate-400">Chưa có hoạt động nào.</td></tr>
            )}
            {items.map((a) => (
              <tr key={a.activityID} className="border-t border-slate-100 dark:border-slate-800">
                <td className="whitespace-nowrap px-3 py-2 text-slate-600 dark:text-slate-300">{fmtDateTime(a.createdDate)}</td>
                <td className="px-3 py-2 text-slate-800 dark:text-slate-100">{a.username ?? "Khách vãng lai"}</td>
                <td className="px-3 py-2 font-medium text-slate-700 dark:text-slate-200">{a.activityType}</td>
                <td className="px-3 py-2 text-xs text-slate-600 dark:text-slate-300">
                  {a.resourceType ? `${a.resourceType} #${a.resourceID ?? ""}` : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Pager page={page} totalPages={totalPages} setPage={setPage} />
    </div>
  );
}
