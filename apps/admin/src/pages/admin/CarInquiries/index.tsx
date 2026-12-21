import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import { ChevronLeft, ChevronRight, UserCog } from "lucide-react";

import { notify, Select, type SelectOption, DataTable } from "@ntphong04102k4/core-sdk";
import { formatDateTime } from "@/common/utils/formatDate";
import { carInquiryRouteFn } from "@soldcars/shared/services/api/functions/CarInquiry/Routes.Fn";
import type { CarInquiryViewModel } from "@soldcars/shared/shared/types/Reponse/CarInquiry";

const STATUS_OPTIONS: SelectOption[] = [
  { value: "New", label: "Mới" },
  { value: "Contacted", label: "Đã liên hệ" },
  { value: "Closed", label: "Đã đóng" },
];

export default function AdminCarInquiriesPage() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const pageSize = 10;

  const { data, isLoading, error } = useQuery({
    queryKey: ["car-inquiries", page, pageSize, status],
    queryFn: () =>
      carInquiryRouteFn.getPaging({
        page,
        pageSize,
        ...(status ? { status } : {}),
      }),
  });

  const updateStatus = useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      carInquiryRouteFn.updateStatus(id, { status }),
    onSuccess: () => {
      notify.success("Cập nhật trạng thái thành công");
      void queryClient.invalidateQueries({ queryKey: ["car-inquiries"] });
    },
  });

  const items = data?.data ?? [];
  const total = data?.totalCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const columns = useMemo<ColumnDef<CarInquiryViewModel>[]>(
    () => [
      {
        id: "car",
        header: "Xe",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            {row.original.carImagePath ? (
              <img
                src={row.original.carImagePath}
                alt={row.original.carName ?? ""}
                className="h-10 w-14 rounded-md object-cover"
              />
            ) : (
              <div className="h-10 w-14 rounded-md bg-slate-100 dark:bg-slate-800" />
            )}
            <span className="font-medium text-slate-900 dark:text-slate-100">{row.original.carName ?? `#${row.original.carID}`}</span>
          </div>
        ),
      },
      {
        id: "customer",
        header: "Khách hàng",
        cell: ({ row }) => (
          <div className="text-sm">
            <p className="font-medium text-slate-900 dark:text-slate-100">{row.original.fullName}</p>
            <p className="text-slate-500 dark:text-slate-400">{row.original.phone}</p>
            {row.original.email ? <p className="text-slate-500 dark:text-slate-400">{row.original.email}</p> : null}
          </div>
        ),
      },
      {
        accessorKey: "message",
        header: "Ghi chú",
        cell: ({ getValue }) => <span className="text-sm text-slate-600 dark:text-slate-300">{String(getValue() ?? "-")}</span>,
      },
      {
        id: "status",
        header: "Trạng thái",
        cell: ({ row }) => (
          <Select
            options={STATUS_OPTIONS}
            value={row.original.status}
            onChange={(e) => updateStatus.mutate({ id: row.original.inquiryID, status: e.target.value })}
            disabled={updateStatus.isPending}
          />
        ),
      },
      {
        accessorKey: "createdDate",
        header: "Ngày tạo",
        cell: ({ getValue }) => formatDateTime(getValue() as string),
      },
    ],
    [updateStatus]
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-2">
        <UserCog className="h-6 w-6 text-blue-500" />
        <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">Khách quan tâm</h1>
      </div>

      <div style={{ maxWidth: 220 }}>
        <Select
          options={STATUS_OPTIONS}
          placeholder="Tất cả trạng thái"
          value={status}
          onChange={(e) => {
            setPage(1);
            setStatus(e.target.value);
          }}
        />
      </div>

      {error ? (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-700 dark:bg-red-900/40 dark:text-red-200">
          Không thể tải danh sách khách quan tâm. Vui lòng thử lại.
        </div>
      ) : (
        <DataTable
          data={items}
          columns={columns}
          loading={isLoading}
          getRowId={(row) => String(row.inquiryID)}
          emptyTitle="Chưa có khách hàng quan tâm"
          emptyDescription="Chưa có yêu cầu liên hệ nào cho xe hết hàng."
        />
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-slate-500 dark:text-slate-400">
            Tổng {total} · Trang {page}/{totalPages}
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Trước</span>
            </button>
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span>Sau</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
