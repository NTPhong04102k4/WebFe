import { useEffect, useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import type { ColumnDef } from "@tanstack/react-table";

import { DataTable, HoverInfo, Loading, notify } from "@ntphong04102k4/core-sdk";
import {
  useAccessoryMutations,
  useInactiveAccessories,
} from "@soldcars/shared/query/accessory/useAccessoryQueries";
import type { InactiveAccessoryItem } from "@soldcars/shared/shared/types/Reponse/accessories/accessory";

import { AccessoryPagination } from "./AccessoryPagination";

const PAGE_SIZE = 20;

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(value);

const formatDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleString("vi-VN");
};

/** Tab "Đã ngừng bán": danh sách phụ kiện bị xoá mềm + nút khôi phục. Chỉ render cho Admin/SuperAdmin. */
export function InactiveAccessoryPanel() {
  const [page, setPage] = useState(1);
  const { data, isLoading, error } = useInactiveAccessories(page, PAGE_SIZE, true);
  const { restoreAccessory } = useAccessoryMutations();

  const items = data?.data ?? [];
  const totalPages = Math.ceil((data?.totalCount ?? 0) / PAGE_SIZE);
  const restoringId = restoreAccessory.isPending ? restoreAccessory.variables : null;

  // Khôi phục món cuối của trang cuối → lùi về trang còn dữ liệu thay vì để bảng trống.
  useEffect(() => {
    if (totalPages > 0 && page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  const columns = useMemo<ColumnDef<InactiveAccessoryItem>[]>(
    () => [
      {
        accessorKey: "accessoryName",
        header: "Phụ kiện",
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="flex min-w-[260px] items-center gap-3 opacity-80">
              <div className="h-14 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-slate-200 dark:bg-slate-800">
                {item.imagePath ? (
                  <img className="h-full w-full object-cover grayscale" src={item.imagePath} alt={item.accessoryName} />
                ) : null}
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold text-slate-800 dark:text-slate-100">
                  {item.accessoryName}
                </div>
                <div className="truncate text-xs text-slate-600 dark:text-slate-300">{item.accessoryCode}</div>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "categoryName",
        header: "Danh mục",
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span>{row.original.categoryName || "-"}</span>
            {!row.original.categoryIsActive && (
              <span className="text-xs font-medium text-amber-700 dark:text-amber-300">Danh mục đang tắt</span>
            )}
          </div>
        ),
      },
      {
        accessorKey: "price",
        header: "Giá bán",
        cell: ({ row }) => formatCurrency(row.original.price),
      },
      {
        accessorKey: "stockQuantity",
        header: "Tồn kho",
        cell: ({ row }) => String(row.original.stockQuantity ?? 0),
      },
      {
        accessorKey: "updatedDate",
        header: "Ngừng bán lúc",
        cell: ({ row }) => formatDate(row.original.updatedDate),
      },
      {
        id: "actions",
        header: "Hành động",
        enableSorting: false,
        cell: ({ row }) => {
          const item = row.original;
          const blocked = !item.categoryIsActive;
          const isRestoring = restoringId === item.accessoryID;

          return (
            <div className="flex justify-end">
              <HoverInfo
                content={blocked ? "Hãy bật lại danh mục trước khi khôi phục phụ kiện" : "Bán lại phụ kiện này"}
              >
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-lg border-2 border-emerald-500 bg-white px-3 py-1.5 text-sm font-medium text-emerald-700 hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 disabled:cursor-not-allowed disabled:opacity-50 dark:border-emerald-400/60 dark:bg-slate-900 dark:text-emerald-200 dark:hover:bg-emerald-900/40"
                  disabled={blocked || restoreAccessory.isPending}
                  aria-label={`Khôi phục ${item.accessoryName}`}
                  onClick={() =>
                    restoreAccessory.mutate(item.accessoryID, {
                      onSuccess: () => notify.success(`Đã khôi phục "${item.accessoryName}"`),
                      // lỗi (404/422) đã được interceptor hiển thị toast
                    })
                  }
                >
                  <RotateCcw className={`h-4 w-4 ${isRestoring ? "animate-spin" : ""}`} />
                  <span>{isRestoring ? "Đang khôi phục..." : "Khôi phục"}</span>
                </button>
              </HoverInfo>
            </div>
          );
        },
      },
    ],
    [restoreAccessory, restoringId]
  );

  if (isLoading) return <Loading label="Đang tải phụ kiện đã ngừng bán..." />;

  if (error) {
    return (
      <div className="rounded-xl border-2 border-red-500 bg-red-50 p-4 text-sm font-medium text-slate-800 dark:border-red-400 dark:bg-red-900 dark:text-slate-100">
        Lỗi: {error.message}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <DataTable
        data={items}
        columns={columns}
        getRowId={(item) => String(item.accessoryID)}
        emptyTitle="Không có phụ kiện đã ngừng bán"
        emptyDescription="Phụ kiện bị xoá sẽ hiện ở đây để khôi phục."
      />
      {totalPages > 1 && <AccessoryPagination page={page} totalPages={totalPages} onPageChange={setPage} />}
    </div>
  );
}
