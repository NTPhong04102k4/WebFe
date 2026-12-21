import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye } from "lucide-react";

import { DataTable } from "@ntphong04102k4/core-sdk";
import type { UserProfile } from "@soldcars/shared/shared/types/Reponse/auth/user";

type UserTableProps = {
  users: UserProfile[];
  loading: boolean;
  onView: (user: UserProfile) => void;
};

function formatDate(value?: string | null) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("vi-VN").format(date);
}

function displayName(user: UserProfile) {
  return user.fullName || user.username || user.email || user.userID;
}

function statusClass(user: UserProfile) {
  if (user.isLocked) return "border-red-300 bg-red-50 text-red-700 dark:border-red-500/60 dark:bg-red-900/50 dark:text-red-200";
  if (!user.isActive) return "border-slate-300 bg-slate-100 text-slate-700 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200";
  return "border-emerald-300 bg-emerald-50 text-emerald-700 dark:border-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300";
}

function statusLabel(user: UserProfile) {
  if (user.isLocked) return "Bị khóa";
  if (!user.isActive) return "Tạm dừng";
  return "Đang hoạt động";
}

export function UserTable({ users, loading, onView }: UserTableProps) {
  const columns = useMemo<ColumnDef<UserProfile>[]>(
    () => [
      {
        accessorKey: "fullName",
        header: "Người dùng",
        cell: ({ row }) => {
          const user = row.original;
          return (
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 flex-shrink-0 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                {user.image ? (
                  <img className="h-full w-full object-cover" src={user.image} alt={displayName(user)} />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-sm font-bold text-slate-700 dark:text-slate-100">
                    {displayName(user).charAt(0).toUpperCase()}
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">{displayName(user)}</div>
                <div className="truncate text-xs text-slate-600 dark:text-slate-300">@{user.username}</div>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "email",
        header: "Email",
        cell: ({ row }) => (
          <div className="max-w-xs">
            <div className="truncate">{row.original.email || "-"}</div>
            <div className="text-xs text-slate-600 dark:text-slate-300">
              {row.original.emailVerified ? "Đã xác thực" : "Chưa xác thực"}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "phone",
        header: "Số điện thoại",
        cell: ({ getValue }) => String(getValue() || "-"),
      },
      {
        accessorKey: "isActive",
        header: "Trạng thái",
        cell: ({ row }) => (
          <span className={`inline-flex rounded-full border px-2.5 py-1 text-xs font-semibold ${statusClass(row.original)}`}>
            {statusLabel(row.original)}
          </span>
        ),
      },
      {
        accessorKey: "createdDate",
        header: "Ngày tạo",
        cell: ({ getValue }) => formatDate(String(getValue() || "")),
      },
      {
        id: "actions",
        header: "Hành động",
        enableSorting: false,
        cell: ({ row }) => (
          <div className="flex justify-end">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border-2 border-slate-400 bg-white px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:border-slate-500 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 dark:focus:ring-blue-300/30"
              onClick={() => onView(row.original)}
            >
              <Eye className="h-4 w-4" />
              Chi tiết
            </button>
          </div>
        ),
      },
    ],
    [onView]
  );

  return (
    <DataTable
      data={users}
      columns={columns}
      loading={loading}
      getRowId={(user) => user.userUUID ?? user.userID}
      emptyTitle="Không có người dùng"
      emptyDescription="Chưa có người dùng phù hợp với bộ lọc hiện tại."
    />
  );
}
