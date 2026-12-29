"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye, X } from "lucide-react";

import { LoadingSpinner, Select, DataTable } from "@ntphong04102k4/core-sdk";
import type { WorkOrderViewModel } from "@soldcars/shared/services/api/functions/workshop/workshop.types";

import { workOrderBill } from "@soldcars/shared/common/utils/workOrderBill";

import { useWorkOrdersHandler } from "./useWorkOrdersHandler";
import { ServiceReviewPanel } from "./components/ServiceReviewPanel";
import { WorkOrderPhotoGallery } from "./components/WorkOrderPhotoGallery";
import shell from "../account-shell.module.scss";

const money = (value: number | null | undefined) => `${(value ?? 0).toLocaleString("vi-VN")} ₫`;

function WorkOrderBillSummary({ workOrder }: { workOrder: WorkOrderViewModel }) {
  const bill = workOrderBill(workOrder);
  return (
    <dl style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: "0.25rem 1rem", maxWidth: 420, fontSize: "0.9rem" }}>
      <dt>Dịch vụ</dt>
      <dd>{money(workOrder.serviceCost)}</dd>
      <dt>Phụ tùng</dt>
      <dd>{money(workOrder.partsCost)}</dd>
      <dt>Thuế</dt>
      <dd>{money(workOrder.taxAmount)}</dd>
      {bill.memberDiscount > 0 && (
        <>
          <dt>{bill.memberDiscountLabel}</dt>
          <dd>-{money(bill.memberDiscount)}</dd>
        </>
      )}
      {bill.otherDiscount > 0 && (
        <>
          <dt>Giảm thêm</dt>
          <dd>-{money(bill.otherDiscount)}</dd>
        </>
      )}
      <dt><strong>Phải trả</strong></dt>
      <dd><strong>{money(bill.netTotal)}</strong></dd>
    </dl>
  );
}

export const WORK_ORDER_STATUS_LABEL: Record<string, string> = {
  Open: "Mở",
  InProgress: "Đang tiến hành",
  WaitingParts: "Chờ phụ tùng",
  QualityCheck: "Kiểm tra chất lượng",
  Completed: "Hoàn thành",
  AwaitingHandover: "Chờ bàn giao",
  Delivered: "Đã giao xe",
  Cancelled: "Đã hủy",
};

export const WORK_ORDER_PAYMENT_STATUS_LABEL: Record<string, string> = {
  Pending: "Chờ thanh toán",
  PartialPaid: "Thanh toán một phần",
  Paid: "Đã thanh toán",
  Failed: "Thất bại",
};

const PAYMENT_METHOD_LABEL: Record<string, string> = {
  Cash: "Tiền mặt",
  Transfer: "Chuyển khoản",
  Mixed: "Kết hợp",
};

export function workOrderStatusLabel(status?: string | null) {
  if (!status) return "—";
  return WORK_ORDER_STATUS_LABEL[status] ?? status;
}

export function workOrderPaymentStatusLabel(status?: string | null) {
  if (!status) return "—";
  return WORK_ORDER_PAYMENT_STATUS_LABEL[status] ?? status;
}

export function paymentMethodLabel(method?: string | null) {
  if (!method) return "—";
  return PAYMENT_METHOD_LABEL[method] ?? method;
}

function WorkOrderItemsPreview({ workOrder }: { workOrder: WorkOrderViewModel }) {
  const items = [
    ...(workOrder.services ?? []).map((s) => ({
      key: `svc-${s.workOrderServiceID}`,
      name: s.serviceName ?? `Dịch vụ #${s.serviceID}`,
      imagePath: null as string | null | undefined,
      quantity: 1,
      unitPrice: s.unitPrice,
    })),
    ...(workOrder.parts ?? []).map((p) => ({
      key: `part-${p.workOrderPartID}`,
      name: p.accessoryName ?? `Phụ tùng #${p.accessoryID}`,
      imagePath: p.accessoryImagePath,
      quantity: p.quantity,
      unitPrice: p.unitPrice,
    })),
  ];

  if (items.length === 0) return <span style={{ color: "#94a3b8" }}>—</span>;

  const visible = items.slice(0, 2);
  const remaining = items.length - visible.length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 180 }}>
      {visible.map((item) => (
        <div key={item.key} style={{ display: "flex", alignItems: "center", gap: 6 }}>
          {item.imagePath ? (
            <img
              src={item.imagePath}
              alt={item.name}
              style={{ width: 28, height: 28, borderRadius: 6, objectFit: "cover", border: "1px solid #e2e8f0", flexShrink: 0 }}
            />
          ) : (
            <div style={{ width: 28, height: 28, borderRadius: 6, background: "#f1f5f9", flexShrink: 0 }} />
          )}
          <div style={{ minWidth: 0 }}>
            <p style={{ margin: 0, fontWeight: 500, fontSize: "0.85rem", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {item.name}
            </p>
            <p style={{ margin: 0, fontSize: "0.75rem", color: "#64748b" }}>
              x{item.quantity} · {item.unitPrice.toLocaleString("vi-VN")} ₫
            </p>
          </div>
        </div>
      ))}
      {remaining > 0 && (
        <span style={{ fontSize: "0.75rem", color: "#94a3b8" }}>+{remaining} mục khác</span>
      )}
    </div>
  );
}

export default function WorkOrdersPage() {
  const h = useWorkOrdersHandler();

  const columns = useMemo<ColumnDef<WorkOrderViewModel>[]>(
    () => [
      { accessorKey: "workOrderNumber", header: "Số phiếu" },
      {
        accessorKey: "status",
        header: "Trạng thái",
        cell: ({ getValue }) => (
          <span className={shell.badge}>{workOrderStatusLabel(getValue<string>())}</span>
        ),
      },
      {
        id: "items",
        header: "Dịch vụ / Phụ tùng",
        cell: ({ row }) => <WorkOrderItemsPreview workOrder={row.original} />,
      },
      {
        accessorKey: "paymentMethod",
        header: "Phương thức TT",
        cell: ({ getValue }) => paymentMethodLabel(getValue<string | null | undefined>()),
      },
      {
        accessorKey: "totalAmount",
        header: "Phải trả",
        cell: ({ row }) => money(workOrderBill(row.original).netTotal),
      },
      {
        id: "actions",
        header: "Chi tiết",
        cell: ({ row }) => {
          const isOpen = h.openId === row.original.workOrderID;
          return (
            <button
              type="button"
              className={`${shell.btn} ${shell.secondary} inline-flex items-center gap-1.5`}
              onClick={() => h.toggleDetail(row.original.workOrderID)}
            >
              {isOpen ? <X className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              {isOpen ? "Đóng" : "Xem"}
            </button>
          );
        },
      },
    ],
    [h.openId, h.toggleDetail]
  );

  return (
    <section>
      <h2 className={shell.title}>Phiếu sửa chữa</h2>
      <p className={shell.sub}>Theo dõi phiếu công việc và gửi đánh giá sau khi hoàn tất.</p>

      <div style={{ maxWidth: 400 }}>
        <Select
          label="Lọc theo xe"
          options={h.vehicleOptions}
          placeholder="Tất cả xe"
          value={h.vehicleFilter}
          onChange={(e) => h.handleVehicleFilterChange(e.target.value)}
        />
      </div>

      <DataTable
        data={h.rows}
        columns={columns}
        getRowId={(row) => String(row.workOrderID)}
        loading={h.isLoading}
        emptyTitle="Chưa có phiếu sửa chữa"
        emptyDescription="Phiếu sẽ xuất hiện sau khi bạn đặt lịch hẹn."
      />

      {h.openId != null && (
        <div className={shell.card} style={{ marginTop: "1rem" }}>
          {h.detailLoading && <LoadingSpinner size="sm" />}
          {h.detailData && (
            <>
              <p style={{ marginTop: 0 }}>
                <strong>{h.detailData.workOrderNumber}</strong> · {h.detailData.vehicleInfo ?? "—"}
              </p>
              <p style={{ fontSize: "0.9rem", color: "#475569" }}>
                Thanh toán: {workOrderPaymentStatusLabel(h.detailData.paymentStatus)}
              </p>
              <WorkOrderBillSummary workOrder={h.detailData} />

              <WorkOrderPhotoGallery workOrderId={h.openId} />

              {h.detailData.status === "Completed" && (
                <ServiceReviewPanel
                  workOrderId={h.openId}
                  technicianId={h.detailData.primaryTechnicianID}
                  locationId={h.detailData.locationID}
                />
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
