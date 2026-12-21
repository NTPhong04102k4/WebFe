import { useMemo } from "react";
import dayjs from "dayjs";
import type { ColumnDef } from "@tanstack/react-table";

import { DataTable } from "@ntphong04102k4/core-sdk";
import { formatCurrency } from "@soldcars/shared/common/utils/formatCurrency";
import {
  canCustomerCancelPolicy,
  canFileClaim,
  packageTypeLabel,
  policyStatusLabel,
} from "@soldcars/shared/common/utils/insuranceStatus";
import { dateOnlyFromApi } from "@soldcars/shared/common/utils/localDate";
import type { InsurancePolicyViewModel } from "@soldcars/shared/services/api/functions/insurance/insurance.types";

import shell from "../../account-shell.module.scss";

function formatDateVi(apiDate: string | null | undefined): string {
  const dateOnly = dateOnlyFromApi(apiDate);
  if (!dateOnly) return "—";
  return dayjs(dateOnly).format("DD/MM/YYYY");
}

function statusBadgeStyle(status: string): React.CSSProperties {
  switch (status) {
    case "Active":
      return { background: "#dcfce7", color: "#166534" };
    case "AwaitingPayment":
      return { background: "#fef3c7", color: "#92400e" };
    case "Requested":
      return { background: "#e0f2fe", color: "#075985" };
    case "Rejected":
    case "Cancelled":
      return { background: "#fee2e2", color: "#991b1b" };
    case "Expired":
    default:
      return { background: "#f1f5f9", color: "#475569" };
  }
}

type Props = {
  data: InsurancePolicyViewModel[];
  loading: boolean;
  onRequestCancel: (policy: InsurancePolicyViewModel) => void;
  onFileClaim: (policy: InsurancePolicyViewModel) => void;
};

export function PolicyTable({
  data,
  loading,
  onRequestCancel,
  onFileClaim,
}: Props) {
  const columns = useMemo<ColumnDef<InsurancePolicyViewModel>[]>(
    () => [
      {
        id: "policyNumbers",
        header: "Mã yêu cầu / Số HĐ hãng",
        cell: ({ row }) => {
          const p = row.original;
          return (
            <div>
              <div style={{ fontWeight: 600 }}>{p.policyNumber}</div>
              {p.insurerPolicyNumber && (
                <div style={{ fontSize: "0.75rem", color: "#0369a1" }}>
                  HĐ hãng: {p.insurerPolicyNumber}
                </div>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "vehicleInfo",
        header: "Xe",
        cell: ({ getValue }) => getValue<string | null>() ?? "—",
      },
      {
        id: "packageInfo",
        header: "Gói / Hãng",
        cell: ({ row }) => {
          const p = row.original;
          return (
            <div>
              <div style={{ fontWeight: 600 }}>
                {p.packageName ?? "—"}
                {p.isCompulsory && (
                  <span
                    className={shell.badge}
                    style={{
                      marginLeft: "0.35rem",
                      background: "#fef3c7",
                      color: "#92400e",
                    }}
                  >
                    Bắt buộc
                  </span>
                )}
              </div>
              <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                {[p.companyName, packageTypeLabel(p.packageType)]
                  .filter(Boolean)
                  .join(" · ")}
              </div>
            </div>
          );
        },
      },
      {
        id: "term",
        header: "Thời hạn",
        cell: ({ row }) => {
          const p = row.original;
          const eff = p.effectiveStatus || p.status;
          return (
            <div>
              <div>
                {formatDateVi(p.startDate)} – {formatDateVi(p.endDate)}
              </div>
              {eff === "Active" && p.daysToExpire >= 0 && (
                <span className={shell.badge}>Còn {p.daysToExpire} ngày</span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "premiumAmount",
        header: "Phí",
        cell: ({ getValue }) => formatCurrency(Number(getValue() ?? 0)),
      },
      {
        id: "effectiveStatus",
        header: "Trạng thái",
        cell: ({ row }) => {
          const p = row.original;
          const eff = p.effectiveStatus || p.status;
          const showReason =
            (eff === "Cancelled" || eff === "Rejected") && p.cancelReason;
          return (
            <div>
              <span className={shell.badge} style={statusBadgeStyle(eff)}>
                {policyStatusLabel(eff)}
              </span>
              {showReason && (
                <div
                  style={{
                    fontSize: "0.75rem",
                    color: "#991b1b",
                    marginTop: "0.25rem",
                  }}
                >
                  Lý do: {p.cancelReason}
                </div>
              )}
            </div>
          );
        },
      },
      {
        id: "actions",
        header: "Hành động",
        enableSorting: false,
        cell: ({ row }) => {
          const p = row.original;
          const eff = p.effectiveStatus || p.status;
          return (
            <div className={shell.btnRow} style={{ marginTop: 0 }}>
              {eff === "AwaitingPayment" && p.paymentUrl && (
                <a
                  href={p.paymentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${shell.btn} ${shell.primary}`}
                  style={{ textDecoration: "none", padding: "0.35rem 0.65rem", fontSize: "0.8rem" }}
                >
                  Thanh toán với hãng
                </a>
              )}
              {p.documentUrl && (
                <a
                  href={p.documentUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${shell.btn} ${shell.secondary}`}
                  style={{ textDecoration: "none", padding: "0.35rem 0.65rem", fontSize: "0.8rem" }}
                >
                  Tải giấy chứng nhận
                </a>
              )}
              {canFileClaim(eff) && (
                <button
                  type="button"
                  className={`${shell.btn} ${shell.secondary}`}
                  style={{ padding: "0.35rem 0.65rem", fontSize: "0.8rem" }}
                  onClick={() => onFileClaim(p)}
                >
                  Yêu cầu bồi thường
                </button>
              )}
              {canCustomerCancelPolicy(eff) && (
                <button
                  type="button"
                  className={`${shell.btn} ${shell.danger}`}
                  style={{ padding: "0.35rem 0.65rem", fontSize: "0.8rem" }}
                  onClick={() => onRequestCancel(p)}
                >
                  Huỷ yêu cầu
                </button>
              )}
            </div>
          );
        },
      },
    ],
    [onFileClaim, onRequestCancel]
  );

  return (
    <DataTable
      data={data}
      columns={columns}
      loading={loading}
      getRowId={(row) => String(row.policyID)}
      emptyTitle="Chưa có hợp đồng bảo hiểm"
      emptyDescription="Chuyển sang mục Mua mới để gửi yêu cầu mua gói bảo hiểm phù hợp."
    />
  );
}
