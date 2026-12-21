import { useMemo } from "react";
import { Send, Pencil, Trash2, Users } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";

import { DataTable } from "@ntphong04102k4/core-sdk";
import type { BroadcastViewModel } from "@soldcars/shared/shared/types/Reponse/Broadcast";
import { STATUS_BADGE, TARGET_LABEL, broadcastStatusLabel, formatDt } from "../broadcastHelpers";

function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-block px-2 py-0.5 rounded text-xs font-medium ${STATUS_BADGE[status] ?? STATUS_BADGE.Draft}`}>
      {broadcastStatusLabel(status)}
    </span>
  );
}

type Props = {
  data: BroadcastViewModel[];
  isLoading: boolean;
  onEdit: (item: BroadcastViewModel) => void;
  onConfirmSend: (id: number) => void;
  onConfirmDelete: (id: number) => void;
};

export function BroadcastTable({ data, isLoading, onEdit, onConfirmSend, onConfirmDelete }: Props) {
  const columns = useMemo<ColumnDef<BroadcastViewModel>[]>(
    () => [
      {
        id: "title",
        header: "Tiêu đề",
        cell: ({ row }) => (
          <div>
            <div className="font-medium text-slate-800 dark:text-slate-100 max-w-xs truncate">
              {row.original.title}
            </div>
            <div className="text-xs text-slate-400 max-w-xs truncate">{row.original.body}</div>
          </div>
        ),
      },
      {
        id: "target",
        header: "Đối tượng",
        cell: ({ row }) => (
          <div className="text-slate-600 dark:text-slate-300 whitespace-nowrap">
            {TARGET_LABEL[row.original.targetType] ?? row.original.targetType}
            {row.original.targetStaffIDs && row.original.targetStaffIDs.length > 0 ? (
              <div className="flex items-center gap-1 text-xs text-blue-500 mt-0.5">
                <Users className="h-3 w-3" />
                {row.original.targetStaffIDs.length} người
              </div>
            ) : row.original.staffRoleFilter ? (
              <div className="text-xs text-slate-400">{row.original.staffRoleFilter}</div>
            ) : null}
          </div>
        ),
      },
      {
        accessorKey: "status",
        header: "Trạng thái",
        cell: ({ getValue }) => <StatusBadge status={getValue<string>()} />,
      },
      {
        id: "scheduledAt",
        header: "Lịch gửi",
        cell: ({ row }) => (
          <span className="text-slate-500 text-xs whitespace-nowrap">
            {formatDt(row.original.scheduledAt)}
          </span>
        ),
      },
      {
        id: "sentAt",
        header: "Đã gửi lúc",
        cell: ({ row }) => (
          <span className="text-slate-500 text-xs whitespace-nowrap">
            {formatDt(row.original.sentAt)}
          </span>
        ),
      },
      {
        accessorKey: "recipientCount",
        header: "Nhận",
        cell: ({ getValue }) => {
          const count = getValue<number>();
          return (
            <span className="text-center font-medium text-slate-700 dark:text-slate-200">
              {count > 0 ? count : "—"}
            </span>
          );
        },
      },
      {
        id: "creatorName",
        header: "Người tạo",
        cell: ({ row }) => (
          <span className="text-slate-500 text-xs">{row.original.creatorName ?? "—"}</span>
        ),
      },
      {
        id: "actions",
        header: "Thao tác",
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="flex items-center justify-end gap-1.5">
              {(item.status === "Draft" || item.status === "Scheduled") && (
                <>
                  <button
                    type="button"
                    title="Gửi ngay"
                    onClick={() => onConfirmSend(item.broadcastID)}
                    className="inline-flex items-center gap-1 rounded-lg border border-green-300 px-2.5 py-1 text-xs font-medium text-green-700 hover:bg-green-50 dark:border-green-500/60 dark:text-green-300 dark:hover:bg-green-900/30"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Gửi
                  </button>
                  {item.status === "Draft" && (
                    <button
                      type="button"
                      title="Chỉnh sửa"
                      onClick={() => onEdit(item)}
                      className="inline-flex items-center gap-1 rounded-lg border border-blue-300 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50 dark:border-blue-500/60 dark:text-blue-300 dark:hover:bg-blue-900/30"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Sửa
                    </button>
                  )}
                </>
              )}
              {item.status !== "Sending" && (
                <button
                  type="button"
                  title="Xoá"
                  onClick={() => onConfirmDelete(item.broadcastID)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-300 px-2.5 py-1 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-400/60 dark:text-red-200 dark:hover:bg-red-900/50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Xoá
                </button>
              )}
            </div>
          );
        },
      },
    ],
    [onEdit, onConfirmSend, onConfirmDelete]
  );

  return (
    <DataTable
      data={data}
      columns={columns}
      getRowId={(row) => String(row.broadcastID)}
      loading={isLoading}
      emptyTitle="Chưa có thông báo nào"
      emptyDescription="Tạo thông báo mới để bắt đầu."
    />
  );
}
