import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import dayjs from "dayjs";
import {
  DataTable,
  EmptyState,
  Input,
  Modal,
  SelectField,
  notify,
} from "@ntphong04102k4/core-sdk";

import {
  useInsuranceClaimMutations,
  useInsuranceClaims,
} from "@soldcars/shared/query/insurance/useInsuranceQueries";
import type {
  InsuranceClaimOutcome,
  InsuranceClaimViewModel,
} from "@soldcars/shared/services/api/functions/insurance/insurance.types";
import { formatCurrency } from "@soldcars/shared/common/utils/formatCurrency";
import {
  claimOutcomeLabel,
  claimStaffActions,
  claimStatusLabel,
} from "@soldcars/shared/common/utils/insuranceStatus";
import { dateOnlyFromApi } from "@soldcars/shared/common/utils/localDate";
import {
  validateClaimProgress,
  type ClaimProgressFormField,
} from "@/common/validation/adminForms";

function formatDateVi(apiDate: string | null | undefined): string {
  const d = dateOnlyFromApi(apiDate);
  if (!d) return "—";
  return dayjs(d).format("DD/MM/YYYY");
}

function claimBadgeClass(status: string): string {
  switch (status) {
    case "Submitted":
      return "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300";
    case "ForwardedToInsurer":
    case "InsurerProcessing":
      return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300";
    case "Closed":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300";
    case "Cancelled":
      return "bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-300";
    default:
      return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";
  }
}

export default function AdminInsuranceClaimsPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");

  // Forward modal state
  const [forwardTarget, setForwardTarget] =
    useState<InsuranceClaimViewModel | null>(null);
  const [insurerClaimNumber, setInsurerClaimNumber] = useState("");
  const [forwardNotes, setForwardNotes] = useState("");
  const [forwardError, setForwardError] = useState<string | undefined>();

  // Progress modal state
  const [progressTarget, setProgressTarget] =
    useState<InsuranceClaimViewModel | null>(null);
  const [nextStatus, setNextStatus] = useState<"InsurerProcessing" | "Closed">(
    "InsurerProcessing"
  );
  const [insurerOutcome, setInsurerOutcome] = useState<string>("");
  const [settledAmount, setSettledAmount] = useState<string>("");
  const [progressNotes, setProgressNotes] = useState<string>("");
  const [progressErrors, setProgressErrors] = useState<
    Partial<Record<ClaimProgressFormField, string>>
  >({});

  const { data, isLoading, error } = useInsuranceClaims({
    page,
    pageSize: 20,
    status: statusFilter || undefined,
  });
  const { forwardClaim, updateClaimStatus } = useInsuranceClaimMutations();
  const claims = data?.data ?? [];

  const openForward = (claim: InsuranceClaimViewModel) => {
    setForwardTarget(claim);
    setInsurerClaimNumber(claim.insurerClaimNumber ?? "");
    setForwardNotes(claim.notes ?? "");
    setForwardError(undefined);
  };

  const openProgress = (claim: InsuranceClaimViewModel) => {
    setProgressTarget(claim);
    setNextStatus(
      claim.status === "InsurerProcessing" ? "Closed" : "InsurerProcessing"
    );
    setInsurerOutcome(claim.insurerOutcome ?? "");
    setSettledAmount(
      claim.insurerSettledAmount != null
        ? String(claim.insurerSettledAmount)
        : ""
    );
    setProgressNotes(claim.notes ?? "");
    setProgressErrors({});
  };

  const columns = useMemo<ColumnDef<InsuranceClaimViewModel>[]>(
    () => [
      {
        accessorKey: "claimNumber",
        header: "Mã hồ sơ",
        cell: ({ row }) => (
          <div className="font-medium">{row.original.claimNumber}</div>
        ),
      },
      {
        id: "policy",
        header: "Hợp đồng",
        cell: ({ row }) => (
          <div>
            <div className="font-medium">
              {row.original.policyNumber || `#${row.original.policyID}`}
            </div>
            {row.original.insurerPolicyNumber && (
              <div className="text-xs text-slate-500">
                HĐ hãng: {row.original.insurerPolicyNumber}
              </div>
            )}
          </div>
        ),
      },
      {
        accessorKey: "companyName",
        header: "Hãng",
        cell: ({ row }) => (
          <div>
            <div>{row.original.companyName || "—"}</div>
            {row.original.companyClaimHotline && (
              <div className="text-xs text-slate-500">
                {row.original.companyClaimHotline}
              </div>
            )}
          </div>
        ),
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
          <div
            className="max-w-[220px] truncate text-sm text-slate-700 dark:text-slate-300"
            title={row.original.description}
          >
            {row.original.description}
          </div>
        ),
      },
      {
        accessorKey: "claimAmount",
        header: "Thiệt hại ước tính",
        cell: ({ getValue }) => formatCurrency(Number(getValue() || 0)),
      },
      {
        accessorKey: "status",
        header: "Trạng thái",
        cell: ({ row }) => (
          <span
            className={`inline-block rounded-md px-2 py-0.5 text-xs font-medium ${claimBadgeClass(row.original.status)}`}
          >
            {claimStatusLabel(row.original.status)}
          </span>
        ),
      },
      {
        accessorKey: "insurerClaimNumber",
        header: "Mã hồ sơ hãng",
        cell: ({ getValue }) => String(getValue() || "—"),
      },
      {
        id: "outcome",
        header: "Kết quả",
        cell: ({ row }) => {
          const outcomeText = claimOutcomeLabel(row.original.insurerOutcome);
          if (!outcomeText && row.original.insurerSettledAmount == null) {
            return "—";
          }
          return (
            <div className="text-xs space-y-0.5">
              {outcomeText && <div className="font-medium">{outcomeText}</div>}
              {row.original.insurerSettledAmount != null &&
                row.original.insurerSettledAmount > 0 && (
                  <div className="text-emerald-700 dark:text-emerald-400">
                    {formatCurrency(row.original.insurerSettledAmount)}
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
          const actions = claimStaffActions(row.original.status);
          if (actions.length === 0) return null;
          return (
            <div className="flex justify-end gap-1.5">
              {actions.includes("forward") && (
                <button
                  type="button"
                  className="rounded-lg border border-blue-300 px-2.5 py-1 text-xs font-medium text-blue-700 hover:bg-blue-50 dark:border-blue-700 dark:text-blue-300"
                  onClick={() => openForward(row.original)}
                >
                  Chuyển hãng
                </button>
              )}
              {actions.includes("progress") && (
                <button
                  type="button"
                  className="rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-medium text-white hover:bg-blue-700"
                  onClick={() => openProgress(row.original)}
                >
                  Cập nhật tiến độ
                </button>
              )}
            </div>
          );
        },
      },
    ],
    []
  );

  const submitForward = async () => {
    if (!forwardTarget) return;
    const code = insurerClaimNumber.trim();
    if (!code) {
      setForwardError("Vui lòng nhập mã hồ sơ do hãng cấp.");
      return;
    }
    if (code.length > 50) {
      setForwardError("Mã hồ sơ hãng tối đa 50 ký tự.");
      return;
    }
    setForwardError(undefined);
    try {
      await forwardClaim.mutateAsync({
        id: forwardTarget.claimID,
        body: {
          insurerClaimNumber: code,
          notes: forwardNotes.trim() || null,
        },
      });
      notify.success("Đã chuyển hồ sơ bồi thường cho hãng.");
      setForwardTarget(null);
    } catch {
      // interceptor đã hiện toast lỗi
    }
  };

  const submitProgress = async () => {
    if (!progressTarget) return;
    const parsedSettled =
      settledAmount.trim() === "" ? null : Number(settledAmount);
    const errs = validateClaimProgress({
      status: nextStatus,
      insurerOutcome: nextStatus === "Closed" ? insurerOutcome || null : null,
      insurerSettledAmount: nextStatus === "Closed" ? parsedSettled : null,
    });
    if (Object.keys(errs).length > 0) {
      setProgressErrors(errs);
      return;
    }
    setProgressErrors({});
    try {
      await updateClaimStatus.mutateAsync({
        id: progressTarget.claimID,
        body: {
          status: nextStatus,
          ...(nextStatus === "Closed"
            ? {
                insurerOutcome: insurerOutcome as InsuranceClaimOutcome,
                insurerSettledAmount:
                  insurerOutcome === "Rejected" ? null : parsedSettled,
              }
            : {}),
          notes: progressNotes.trim() || null,
        },
      });
      notify.success("Đã cập nhật tiến độ hồ sơ bồi thường.");
      setProgressTarget(null);
    } catch {
      // interceptor đã hiện toast lỗi
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-300 bg-white p-4 dark:border-slate-600 dark:bg-slate-900">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
            Yêu cầu bồi thường
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Tiếp nhận, chuyển hồ sơ cho hãng bảo hiểm và ghi nhận kết quả hãng
            báo
          </p>
        </div>
        <div className="mt-4 sm:max-w-xs">
          <SelectField
            label="Trạng thái"
            value={statusFilter}
            placeholder="Tất cả"
            options={[
              { label: "Đã gửi", value: "Submitted" },
              { label: "Đã chuyển hãng", value: "ForwardedToInsurer" },
              { label: "Hãng đang xử lý", value: "InsurerProcessing" },
              { label: "Đã đóng", value: "Closed" },
              { label: "Đã huỷ", value: "Cancelled" },
            ]}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700">
          Không lấy được danh sách yêu cầu bồi thường. Vui lòng thử lại.
        </div>
      ) : claims.length === 0 && !isLoading ? (
        <div className="rounded-xl border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900">
          <EmptyState
            title="Không có hồ sơ bồi thường"
            description="Chưa có yêu cầu bồi thường phù hợp với bộ lọc hiện tại."
          />
        </div>
      ) : (
        <DataTable
          data={claims}
          columns={columns}
          loading={isLoading}
          getRowId={(row) => String(row.claimID)}
        />
      )}

      <div className="flex items-center justify-between rounded-xl border border-slate-300 bg-white p-3 text-sm dark:border-slate-600 dark:bg-slate-900">
        <span>
          Trang {data?.page ?? page} — {data?.totalCount ?? 0} kết quả
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            className="rounded-lg border px-3 py-1.5 disabled:opacity-50"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Trước
          </button>
          <button
            type="button"
            className="rounded-lg border px-3 py-1.5 disabled:opacity-50"
            disabled={(data?.data.length ?? 0) < 20}
            onClick={() => setPage(page + 1)}
          >
            Sau
          </button>
        </div>
      </div>

      {/* Modal chuyển hãng */}
      <Modal
        open={Boolean(forwardTarget)}
        onClose={() => setForwardTarget(null)}
        title="Chuyển hồ sơ bồi thường cho hãng"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="rounded-lg border px-4 py-2 text-sm"
              onClick={() => setForwardTarget(null)}
              disabled={forwardClaim.isPending}
            >
              Huỷ
            </button>
            <button
              type="button"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50"
              onClick={() => void submitForward()}
              disabled={forwardClaim.isPending}
            >
              {forwardClaim.isPending ? "Đang lưu..." : "Xác nhận chuyển hãng"}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Hồ sơ:{" "}
            <strong className="text-slate-900 dark:text-slate-100">
              {forwardTarget?.claimNumber}
            </strong>{" "}
            — Hãng: <strong>{forwardTarget?.companyName || "—"}</strong>
          </p>
          <Input
            label="Mã hồ sơ do hãng cấp"
            required
            placeholder="Nhập mã hồ sơ tiếp nhận của hãng"
            value={insurerClaimNumber}
            error={forwardError}
            onChange={(e) => {
              setInsurerClaimNumber(e.target.value);
              setForwardError(undefined);
            }}
          />
          <div className="flex flex-col gap-1">
            <label
              htmlFor="forward-claim-notes"
              className="text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Ghi chú (tuỳ chọn)
            </label>
            <textarea
              id="forward-claim-notes"
              rows={3}
              value={forwardNotes}
              onChange={(e) => setForwardNotes(e.target.value)}
              placeholder="Ghi chú nội bộ hoặc thông tin đã chuyển cho hãng..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
        </div>
      </Modal>

      {/* Modal cập nhật tiến độ / đóng hồ sơ */}
      <Modal
        open={Boolean(progressTarget)}
        onClose={() => setProgressTarget(null)}
        title="Cập nhật tiến độ hồ sơ bồi thường"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="rounded-lg border px-4 py-2 text-sm"
              onClick={() => setProgressTarget(null)}
              disabled={updateClaimStatus.isPending}
            >
              Huỷ
            </button>
            <button
              type="button"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50"
              onClick={() => void submitProgress()}
              disabled={updateClaimStatus.isPending}
            >
              {updateClaimStatus.isPending ? "Đang lưu..." : "Lưu cập nhật"}
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Hồ sơ:{" "}
            <strong className="text-slate-900 dark:text-slate-100">
              {progressTarget?.claimNumber}
            </strong>
            {progressTarget?.insurerClaimNumber
              ? ` · Mã hãng: ${progressTarget.insurerClaimNumber}`
              : ""}
          </p>

          <SelectField
            label="Trạng thái mới"
            value={nextStatus}
            error={progressErrors.status}
            options={[
              { label: "Hãng đang xử lý", value: "InsurerProcessing" },
              { label: "Đã đóng (có kết quả từ hãng)", value: "Closed" },
            ]}
            onChange={(e) => {
              const val =
                e.target.value === "Closed" ? "Closed" : "InsurerProcessing";
              setNextStatus(val);
              setProgressErrors({});
            }}
          />

          {nextStatus === "Closed" && (
            <>
              <SelectField
                label="Kết quả hãng báo"
                value={insurerOutcome}
                placeholder="Chọn kết quả"
                error={progressErrors.insurerOutcome}
                options={[
                  { label: "Hãng chấp thuận", value: "Approved" },
                  {
                    label: "Chấp thuận một phần",
                    value: "PartiallyApproved",
                  },
                  { label: "Hãng từ chối", value: "Rejected" },
                ]}
                onChange={(e) => {
                  const val = e.target.value;
                  setInsurerOutcome(val);
                  if (val === "Rejected") {
                    setSettledAmount("");
                  }
                  setProgressErrors((prev) => ({
                    ...prev,
                    insurerOutcome: undefined,
                    insurerSettledAmount: undefined,
                  }));
                }}
              />

              {insurerOutcome !== "Rejected" && (
                <Input
                  label="Số tiền hãng chi trả (VNĐ)"
                  type="number"
                  min={1}
                  placeholder="Nhập số tiền hãng báo chi trả"
                  value={settledAmount}
                  error={progressErrors.insurerSettledAmount}
                  onChange={(e) => {
                    setSettledAmount(e.target.value);
                    setProgressErrors((prev) => ({
                      ...prev,
                      insurerSettledAmount: undefined,
                    }));
                  }}
                />
              )}
            </>
          )}

          <div className="flex flex-col gap-1">
            <label
              htmlFor="progress-claim-notes"
              className="text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Ghi chú (tuỳ chọn)
            </label>
            <textarea
              id="progress-claim-notes"
              rows={3}
              value={progressNotes}
              onChange={(e) => setProgressNotes(e.target.value)}
              placeholder="Ghi chú tiến độ hoặc phản hồi từ công ty bảo hiểm..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>
        </div>
      </Modal>
    </div>
  );
}
