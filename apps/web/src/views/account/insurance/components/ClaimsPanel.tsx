import { useMemo } from "react";
import dayjs from "dayjs";
import type { ColumnDef } from "@tanstack/react-table";

import { DataTable, Input, Modal, Select } from "@ntphong04102k4/core-sdk";
import { formatCurrency } from "@soldcars/shared/common/utils/formatCurrency";
import {
  canCustomerCancelClaim,
  claimOutcomeLabel,
  claimStatusLabel,
} from "@soldcars/shared/common/utils/insuranceStatus";
import { dateOnlyFromApi } from "@soldcars/shared/common/utils/localDate";
import type {
  InsuranceClaimViewModel,
  InsurancePolicyViewModel,
} from "@soldcars/shared/services/api/functions/insurance/insurance.types";

import type { ClaimRequestField } from "../insuranceForm";
import type { ClaimFormState } from "../useInsuranceHandler";
import shell from "../../account-shell.module.scss";

function formatDateVi(apiDate: string | null | undefined): string {
  const dateOnly = dateOnlyFromApi(apiDate);
  if (!dateOnly) return "—";
  return dayjs(dateOnly).format("DD/MM/YYYY");
}

function claimBadgeStyle(status: string): React.CSSProperties {
  switch (status) {
    case "Submitted":
      return { background: "#e0f2fe", color: "#075985" };
    case "ForwardedToInsurer":
    case "InsurerProcessing":
      return { background: "#fef3c7", color: "#92400e" };
    case "Closed":
      return { background: "#dcfce7", color: "#166534" };
    case "Cancelled":
      return { background: "#fee2e2", color: "#991b1b" };
    default:
      return { background: "#f1f5f9", color: "#475569" };
  }
}

type ClaimsPanelProps = {
  claims: InsuranceClaimViewModel[];
  loading: boolean;
  error: string | null;
  activePolicies: InsurancePolicyViewModel[];
  onOpenClaimModal: (policy?: InsurancePolicyViewModel) => void;
  onRequestCancelClaim: (claim: InsuranceClaimViewModel) => void;
};

export function ClaimsPanel({
  claims,
  loading,
  error,
  activePolicies,
  onOpenClaimModal,
  onRequestCancelClaim,
}: ClaimsPanelProps) {
  const columns = useMemo<ColumnDef<InsuranceClaimViewModel>[]>(
    () => [
      {
        accessorKey: "claimNumber",
        header: "Mã hồ sơ",
        cell: ({ row }) => (
          <div>
            <div style={{ fontWeight: 600 }}>{row.original.claimNumber}</div>
            {row.original.insurerClaimNumber && (
              <div style={{ fontSize: "0.75rem", color: "#0369a1" }}>
                Mã hãng: {row.original.insurerClaimNumber}
              </div>
            )}
          </div>
        ),
      },
      {
        id: "policy",
        header: "Hợp đồng",
        cell: ({ row }) => {
          const c = row.original;
          return (
            <div>
              <div>{c.policyNumber ?? `#${c.policyID}`}</div>
              {c.insurerPolicyNumber && (
                <div style={{ fontSize: "0.75rem", color: "#64748b" }}>
                  HĐ hãng: {c.insurerPolicyNumber}
                </div>
              )}
            </div>
          );
        },
      },
      {
        id: "insurer",
        header: "Hãng & Hỗ trợ bồi thường",
        cell: ({ row }) => {
          const c = row.original;
          return (
            <div>
              <div style={{ fontWeight: 600 }}>{c.companyName ?? "—"}</div>
              {c.companyClaimHotline && (
                <div style={{ fontSize: "0.75rem", color: "#334155" }}>
                  Hotline: {c.companyClaimHotline}
                </div>
              )}
              {c.companyClaimUrl && (
                <a
                  href={c.companyClaimUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: "0.75rem", color: "#2563eb" }}
                >
                  Cổng bồi thường của hãng
                </a>
              )}
            </div>
          );
        },
      },
      {
        id: "incidentDate",
        header: "Ngày sự cố",
        cell: ({ row }) => formatDateVi(row.original.incidentDate),
      },
      {
        accessorKey: "description",
        header: "Mô tả",
        cell: ({ row }) => (
          <div style={{ maxWidth: "220px", whiteSpace: "pre-wrap" }}>
            {row.original.description}
          </div>
        ),
      },
      {
        accessorKey: "claimAmount",
        header: "Ước tính thiệt hại",
        cell: ({ getValue }) => formatCurrency(Number(getValue() ?? 0)),
      },
      {
        id: "status",
        header: "Trạng thái / Kết quả",
        cell: ({ row }) => {
          const c = row.original;
          const outcome = claimOutcomeLabel(c.insurerOutcome);
          return (
            <div>
              <span className={shell.badge} style={claimBadgeStyle(c.status)}>
                {claimStatusLabel(c.status)}
              </span>
              {outcome && (
                <div style={{ fontSize: "0.75rem", marginTop: "0.25rem", fontWeight: 600 }}>
                  {outcome}
                </div>
              )}
              {c.insurerSettledAmount != null && c.insurerSettledAmount > 0 && (
                <div style={{ fontSize: "0.75rem", color: "#15803d" }}>
                  Hãng chi: {formatCurrency(c.insurerSettledAmount)}
                </div>
              )}
              {c.notes && (
                <div style={{ fontSize: "0.75rem", color: "#64748b", marginTop: "0.2rem" }}>
                  Ghi chú: {c.notes}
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
          const c = row.original;
          if (!canCustomerCancelClaim(c.status)) return null;
          return (
            <button
              type="button"
              className={`${shell.btn} ${shell.danger}`}
              style={{ padding: "0.35rem 0.65rem", fontSize: "0.8rem" }}
              onClick={() => onRequestCancelClaim(c)}
            >
              Huỷ yêu cầu
            </button>
          );
        },
      },
    ],
    [onRequestCancelClaim]
  );

  return (
    <div>
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "0.75rem",
          marginBottom: "0.85rem",
        }}
      >
        <div>
          <h3 className={shell.title} style={{ fontSize: "1.05rem", marginBottom: "0.2rem" }}>
            Hồ sơ yêu cầu bồi thường
          </h3>
          <p className={shell.sub} style={{ margin: 0 }}>
            SoldCars hỗ trợ tiếp nhận và chuyển hồ sơ cho công ty bảo hiểm xử lý, không trực tiếp xét duyệt hay chi trả.
          </p>
        </div>
        <button
          type="button"
          className={`${shell.btn} ${shell.primary}`}
          disabled={activePolicies.length === 0}
          onClick={() => onOpenClaimModal()}
          title={
            activePolicies.length === 0
              ? "Bạn cần có hợp đồng đang hiệu lực để gửi yêu cầu bồi thường"
              : undefined
          }
        >
          Tạo yêu cầu bồi thường
        </button>
      </div>

      {error && (
        <div
          className={shell.card}
          style={{ borderColor: "#fca5a5", background: "#fef2f2", color: "#991b1b" }}
        >
          {error}
        </div>
      )}

      <DataTable
        data={claims}
        columns={columns}
        loading={loading}
        getRowId={(row) => String(row.claimID)}
        emptyTitle="Chưa có yêu cầu bồi thường"
        emptyDescription="Khi cần hỗ trợ bồi thường cho hợp đồng đang hiệu lực, nhấn Tạo yêu cầu bồi thường."
      />
    </div>
  );
}

type ClaimModalProps = {
  open: boolean;
  activePolicies: InsurancePolicyViewModel[];
  selectedPolicy: InsurancePolicyViewModel | null;
  form: ClaimFormState;
  errors: Partial<Record<ClaimRequestField, string>>;
  submitError: string | null;
  isPending: boolean;
  onClose: () => void;
  onFieldChange: <K extends keyof ClaimFormState>(
    field: K,
    value: ClaimFormState[K]
  ) => void;
  onSubmit: () => Promise<void>;
};

export function ClaimFormModal({
  open,
  activePolicies,
  selectedPolicy,
  form,
  errors,
  submitError,
  isPending,
  onClose,
  onFieldChange,
  onSubmit,
}: ClaimModalProps) {
  const policyOptions = useMemo(
    () =>
      activePolicies.map((p) => ({
        value: p.policyID,
        label: `${p.insurerPolicyNumber || p.policyNumber} · ${p.packageName ?? "Gói BH"} (${p.companyName ?? "Hãng"})`,
      })),
    [activePolicies]
  );

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Gửi yêu cầu bồi thường"
      footer={
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
          <button
            type="button"
            className={`${shell.btn} ${shell.secondary}`}
            onClick={onClose}
            disabled={isPending}
          >
            Đóng
          </button>
          <button
            type="button"
            className={`${shell.btn} ${shell.primary}`}
            onClick={() => void onSubmit()}
            disabled={isPending || !selectedPolicy}
          >
            {isPending ? "Đang gửi..." : "Gửi yêu cầu"}
          </button>
        </div>
      }
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
        <Select
          label="Hợp đồng bảo hiểm đang hiệu lực"
          required
          options={policyOptions}
          placeholder="— Chọn hợp đồng —"
          value={form.policyID ? String(form.policyID) : ""}
          onChange={(e) => onFieldChange("policyID", Number(e.target.value) || 0)}
        />

        {selectedPolicy && (
          <div
            style={{
              padding: "0.75rem",
              borderRadius: "8px",
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              fontSize: "0.82rem",
              color: "#334155",
              lineHeight: 1.5,
            }}
          >
            <div>
              Thời hạn hợp đồng:{" "}
              <strong>
                {formatDateVi(selectedPolicy.startDate)} –{" "}
                {formatDateVi(selectedPolicy.endDate)}
              </strong>
            </div>
            {selectedPolicy.companyClaimHotline && (
              <div>
                Hotline bồi thường của hãng:{" "}
                <strong>{selectedPolicy.companyClaimHotline}</strong>
              </div>
            )}
            {selectedPolicy.companyClaimUrl && (
              <div>
                Cổng bồi thường trực tiếp của hãng:{" "}
                <a
                  href={selectedPolicy.companyClaimUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "#2563eb" }}
                >
                  {selectedPolicy.companyClaimUrl}
                </a>
              </div>
            )}
          </div>
        )}

        <Input
          label="Ngày xảy ra sự cố"
          required
          type="date"
          value={form.incidentDate}
          error={errors.incidentDate}
          onChange={(e) => onFieldChange("incidentDate", e.target.value)}
        />

        <Input
          label="Thiệt hại ước tính (VNĐ)"
          type="number"
          min={0}
          placeholder="0"
          value={form.claimAmount}
          error={errors.claimAmount}
          onChange={(e) => onFieldChange("claimAmount", e.target.value)}
        />

        <div className={shell.field} style={{ marginBottom: 0 }}>
          <label htmlFor="claim-description">
            Mô tả sự cố <span style={{ color: "#dc2626" }}>*</span>
          </label>
          <textarea
            id="claim-description"
            rows={4}
            placeholder="Mô tả chi tiết thời điểm, địa điểm và tình trạng hư hỏng..."
            value={form.description}
            onChange={(e) => onFieldChange("description", e.target.value)}
          />
          {errors.description && (
            <p className={shell.err}>{errors.description}</p>
          )}
        </div>

        {submitError && <p className={shell.err}>{submitError}</p>}
      </div>
    </Modal>
  );
}
