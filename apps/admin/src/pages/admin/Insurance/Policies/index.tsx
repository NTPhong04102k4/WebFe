import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { ColumnDef } from "@tanstack/react-table";
import dayjs from "dayjs";
import {
  BadgeCheck,
  Ban,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileCheck2,
  FileText,
  Link2,
  Plus,
  RefreshCw,
  Search,
  Send,
  X,
  XCircle,
} from "lucide-react";
import {
  DataTable,
  EmptyState,
  Input,
  Modal,
  SelectField,
  notify,
} from "@ntphong04102k4/core-sdk";

import { CustomerPickerModal } from "@/components/common/CustomerPickerModal";
import {
  useInsuranceMutations,
  useInsurancePackages,
  useInsurancePolicies,
  useInsuranceQuote,
} from "@soldcars/shared/query/insurance/useInsuranceQueries";
import { workshopApi } from "@soldcars/shared/services/api/functions/workshop/workshop.api";
import type { InsurancePolicyViewModel } from "@soldcars/shared/services/api/functions/insurance/insurance.types";
import type { UserProfile } from "@soldcars/shared/shared/types/Reponse/auth/user";
import { formatCurrency } from "@soldcars/shared/common/utils/formatCurrency";
import {
  packageTypeLabel,
  policyStaffActions,
  policyStatusLabel,
  pricingDescription,
  type PolicyStaffAction,
} from "@soldcars/shared/common/utils/insuranceStatus";
import {
  dateOnlyFromApi,
  toLocalDateString,
} from "@soldcars/shared/common/utils/localDate";
import {
  validateIssueForm,
  validatePaymentLink,
  validateReason,
  type IssuePolicyFormField,
} from "@/common/validation/adminForms";

type CreatePolicyFormState = {
  userID: string;
  customerVehicleID: number;
  packageID: number;
  startDate: string;
  vehicleValue: string;
};

function formatDateVi(apiDate: string | null | undefined): string {
  const d = dateOnlyFromApi(apiDate);
  if (!d) return "—";
  return dayjs(d).format("DD/MM/YYYY");
}

function statusBadgeClass(status: string): string {
  switch (status) {
    case "Active":
      return "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300";
    case "AwaitingPayment":
      return "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300";
    case "Requested":
      return "bg-sky-100 text-sky-800 dark:bg-sky-900/40 dark:text-sky-300";
    case "Rejected":
    case "Cancelled":
      return "bg-red-50 text-red-600 dark:bg-red-900/50 dark:text-red-200";
    default:
      return "bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200";
  }
}

function CustomerPickerField({
  label,
  user,
  placeholder,
  onPick,
  onClear,
}: {
  label: string;
  user: UserProfile | null;
  placeholder: string;
  onPick: () => void;
  onClear?: () => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
        {label}
      </span>
      {user ? (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm dark:border-slate-600">
          <span className="truncate">
            {user.fullName || user.username}
            {user.email ? ` · ${user.email}` : ""}
            {user.phone ? ` · ${user.phone}` : ""}
          </span>
          {onClear ? (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              aria-label="Bỏ chọn khách hàng"
            >
              <X className="h-3.5 w-3.5" />
              <span>Xoá chọn</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onPick}
              className="inline-flex items-center gap-1 rounded-md border border-slate-300 px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <RefreshCw className="h-3 w-3" />
              <span>Đổi</span>
            </button>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={onPick}
          className="inline-flex items-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-left text-sm text-slate-500 transition-colors hover:border-blue-400 hover:text-blue-600 dark:border-slate-600 dark:text-slate-400 dark:hover:border-blue-400 dark:hover:text-blue-300"
        >
          <Search className="h-4 w-4 shrink-0" />
          <span>{placeholder}</span>
        </button>
      )}
    </div>
  );
}

export default function AdminInsurancePoliciesPage() {
  const todayStr = toLocalDateString(new Date());

  const [page, setPage] = useState(1);
  const [status, setStatus] = useState("");
  const [filterCustomer, setFilterCustomer] = useState<UserProfile | null>(
    null
  );
  const [filterPickerOpen, setFilterPickerOpen] = useState(false);

  // Create modal
  const [createOpen, setCreateOpen] = useState(false);
  const [formCustomer, setFormCustomer] = useState<UserProfile | null>(null);
  const [customerPickerOpen, setCustomerPickerOpen] = useState(false);
  const [form, setForm] = useState<CreatePolicyFormState>({
    userID: "",
    customerVehicleID: 0,
    packageID: 0,
    startDate: todayStr,
    vehicleValue: "",
  });

  // Action modals
  const [paymentLinkTarget, setPaymentLinkTarget] =
    useState<InsurancePolicyViewModel | null>(null);
  const [paymentUrlInput, setPaymentUrlInput] = useState("");
  const [paymentUrlError, setPaymentUrlError] = useState<string | undefined>();

  const [issueTarget, setIssueTarget] =
    useState<InsurancePolicyViewModel | null>(null);
  const [insurerPolicyNumber, setInsurerPolicyNumber] = useState("");
  const [finalPremiumInput, setFinalPremiumInput] = useState("");
  const [issueDocument, setIssueDocument] = useState<File | null>(null);
  const [issueErrors, setIssueErrors] = useState<
    Partial<Record<IssuePolicyFormField, string>>
  >({});

  const [reasonAction, setReasonAction] = useState<{
    mode: "reject" | "cancel";
    policy: InsurancePolicyViewModel;
  } | null>(null);
  const [reasonInput, setReasonInput] = useState("");
  const [reasonError, setReasonError] = useState<string | undefined>();

  const [commissionTarget, setCommissionTarget] =
    useState<InsurancePolicyViewModel | null>(null);

  const { data, isLoading, error } = useInsurancePolicies({
    page,
    pageSize: 20,
    userId: filterCustomer?.userID || undefined,
    status: status || undefined,
  });
  const { data: packages = [] } = useInsurancePackages();
  const {
    createPolicy,
    sendPaymentLink,
    issuePolicy,
    rejectPolicy,
    cancelPolicy,
    markCommissionReceived,
  } = useInsuranceMutations();

  const policies = data?.data ?? [];
  const activePackages = useMemo(
    () => packages.filter((p) => p.isActive),
    [packages]
  );
  const packageOptions = useMemo(
    () =>
      activePackages.map((item) => ({
        label: `${item.packageName} — ${item.companyName ?? ""} (${pricingDescription(item)})`,
        value: String(item.packageID),
      })),
    [activePackages]
  );

  const selectedPackage = useMemo(
    () => packages.find((p) => p.packageID === form.packageID) ?? null,
    [packages, form.packageID]
  );

  // Debounce 400ms cho báo giá trong form tạo hộ khách
  const [debouncedQuote, setDebouncedQuote] = useState<{
    packageID: number;
    pricingMethod: string | null;
    vehicleValue: number | null;
  }>({ packageID: 0, pricingMethod: null, vehicleValue: null });

  useEffect(() => {
    const parsed = form.vehicleValue.trim() ? Number(form.vehicleValue) : null;
    const validVal =
      parsed != null && Number.isFinite(parsed) && parsed > 0 ? parsed : null;
    const method = selectedPackage?.pricingMethod ?? null;
    const timer = window.setTimeout(() => {
      setDebouncedQuote({
        packageID: form.packageID,
        pricingMethod: method,
        vehicleValue: method === "Rate" ? validVal : null,
      });
    }, 400);
    return () => window.clearTimeout(timer);
  }, [form.packageID, form.vehicleValue, selectedPackage]);

  const shouldQuote =
    createOpen &&
    debouncedQuote.packageID > 0 &&
    (debouncedQuote.pricingMethod !== "Rate" ||
      (debouncedQuote.vehicleValue != null && debouncedQuote.vehicleValue > 0));

  const { data: quote, isFetching: quoteLoading } = useInsuranceQuote(
    debouncedQuote.packageID,
    debouncedQuote.pricingMethod === "Rate"
      ? debouncedQuote.vehicleValue
      : undefined,
    shouldQuote
  );

  // Xe của khách hàng đang chọn
  const { data: vehicleData } = useQuery({
    queryKey: ["customer-vehicles", formCustomer?.userID],
    queryFn: () =>
      workshopApi.listCustomerVehicles({
        userId: String(formCustomer!.userID),
        pageSize: 100,
      }),
    enabled: Boolean(formCustomer?.userID),
  });
  const vehicleOptions = useMemo(
    () =>
      (vehicleData?.data ?? []).map((v) => ({
        value: String(v.customerVehicleID),
        label: `${v.brandName ? `${v.brandName} ` : ""}${v.modelName} - ${v.licensePlate || v.vin}`,
      })),
    [vehicleData]
  );

  useEffect(() => {
    if (vehicleOptions.length === 0) return;
    if (vehicleOptions.some((o) => o.value === String(form.customerVehicleID)))
      return;
    setForm((f) => ({
      ...f,
      customerVehicleID: Number(vehicleOptions[0].value),
    }));
  }, [vehicleOptions, form.customerVehicleID]);

  const openActionModal = (
    action: PolicyStaffAction,
    policy: InsurancePolicyViewModel
  ) => {
    if (action === "paymentLink") {
      setPaymentLinkTarget(policy);
      setPaymentUrlInput(policy.paymentUrl ?? "");
      setPaymentUrlError(undefined);
    } else if (action === "issue") {
      setIssueTarget(policy);
      setInsurerPolicyNumber(policy.insurerPolicyNumber ?? "");
      setFinalPremiumInput(String(policy.premiumAmount ?? ""));
      setIssueDocument(null);
      setIssueErrors({});
    } else if (action === "reject" || action === "cancel") {
      setReasonAction({ mode: action, policy });
      setReasonInput("");
      setReasonError(undefined);
    } else if (action === "commissionReceived") {
      setCommissionTarget(policy);
    }
  };

  const columns = useMemo<ColumnDef<InsurancePolicyViewModel>[]>(
    () => [
      {
        accessorKey: "policyNumber",
        header: "Mã yêu cầu",
        cell: ({ row }) => (
          <div>
            <div className="font-medium text-slate-900 dark:text-slate-100">
              {row.original.policyNumber}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {formatDateVi(row.original.startDate)} –{" "}
              {formatDateVi(row.original.endDate)}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "insurerPolicyNumber",
        header: "Số HĐ hãng",
        cell: ({ row }) => (
          <div>
            <div>{row.original.insurerPolicyNumber || "—"}</div>
            {row.original.documentUrl && (
              <a
                href={row.original.documentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline dark:text-blue-300"
              >
                <FileText className="h-3 w-3 shrink-0" />
                <span>Xem GCN</span>
              </a>
            )}
          </div>
        ),
      },
      {
        id: "customerVehicle",
        header: "Khách / Xe",
        cell: ({ row }) => (
          <div>
            <div className="font-medium text-slate-900 dark:text-slate-100">
              {row.original.ownerFullName || row.original.userID}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {row.original.vehicleInfo || "—"}
            </div>
          </div>
        ),
      },
      {
        id: "package",
        header: "Gói",
        cell: ({ row }) => (
          <div>
            <div className="font-medium text-slate-900 dark:text-slate-100">
              {row.original.packageName || "—"}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400">
              {[
                row.original.companyName,
                packageTypeLabel(row.original.packageType),
              ]
                .filter(Boolean)
                .join(" · ")}
            </div>
          </div>
        ),
      },
      {
        accessorKey: "premiumAmount",
        header: "Phí",
        cell: ({ getValue }) => formatCurrency(Number(getValue() || 0)),
      },
      {
        id: "effectiveStatus",
        header: "Trạng thái",
        cell: ({ row }) => {
          const eff = row.original.effectiveStatus || row.original.status;
          return (
            <div className="space-y-1">
              <span
                className={`inline-block rounded-md px-2 py-0.5 text-xs font-medium ${statusBadgeClass(eff)}`}
              >
                {policyStatusLabel(eff)}
              </span>
              {row.original.paymentUrl && eff === "AwaitingPayment" && (
                <div>
                  <a
                    href={row.original.paymentUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline dark:text-blue-300"
                  >
                    <ExternalLink className="h-3 w-3 shrink-0" />
                    <span>Link thanh toán</span>
                  </a>
                </div>
              )}
              {(eff === "Cancelled" || eff === "Rejected") &&
                row.original.cancelReason && (
                  <div className="max-w-[200px] text-xs text-red-500 dark:text-red-200">
                    Lý do: {row.original.cancelReason}
                  </div>
                )}
            </div>
          );
        },
      },
      {
        id: "commission",
        header: "Hoa hồng",
        cell: ({ row }) => {
          const { commissionAmount, commissionStatus } = row.original;
          if (
            commissionAmount == null &&
            (!commissionStatus || commissionStatus === "None")
          ) {
            return "—";
          }
          return (
            <div className="text-xs space-y-0.5">
              {commissionAmount != null && (
                <div className="font-medium">
                  {formatCurrency(commissionAmount)}
                </div>
              )}
              {commissionStatus === "Pending" && (
                <span className="inline-block rounded bg-amber-100 px-1.5 py-0.5 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                  Chờ nhận
                </span>
              )}
              {commissionStatus === "Received" && (
                <span className="inline-block rounded bg-emerald-100 px-1.5 py-0.5 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                  Đã nhận
                </span>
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
          const actions = policyStaffActions(eff, p.commissionStatus);
          if (actions.length === 0) return null;
          return (
            <div className="flex flex-wrap justify-end gap-1.5">
              {actions.map((act) => {
                if (act === "paymentLink") {
                  return (
                    <button
                      key={act}
                      type="button"
                      className="inline-flex items-center gap-1 rounded-lg border border-blue-300 px-2.5 py-1 text-xs font-medium text-blue-700 transition-colors hover:bg-blue-50 dark:border-blue-400/60 dark:text-blue-300 dark:hover:bg-blue-900/50"
                      onClick={() => openActionModal(act, p)}
                    >
                      <Link2 className="h-3.5 w-3.5 shrink-0" />
                      <span>Gửi link thanh toán</span>
                    </button>
                  );
                }
                if (act === "issue") {
                  return (
                    <button
                      key={act}
                      type="button"
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-medium text-white transition-colors hover:bg-emerald-700 dark:bg-emerald-600 dark:hover:bg-emerald-500"
                      onClick={() => openActionModal(act, p)}
                    >
                      <FileCheck2 className="h-3.5 w-3.5 shrink-0" />
                      <span>Phát hành</span>
                    </button>
                  );
                }
                if (act === "reject") {
                  return (
                    <button
                      key={act}
                      type="button"
                      className="inline-flex items-center gap-1 rounded-lg border border-amber-300 px-2.5 py-1 text-xs font-medium text-amber-700 transition-colors hover:bg-amber-50 dark:border-amber-500/60 dark:text-amber-300 dark:hover:bg-amber-900/40"
                      onClick={() => openActionModal(act, p)}
                    >
                      <Ban className="h-3.5 w-3.5 shrink-0" />
                      <span>Hãng từ chối</span>
                    </button>
                  );
                }
                if (act === "cancel") {
                  return (
                    <button
                      key={act}
                      type="button"
                      className="inline-flex items-center gap-1 rounded-lg border border-red-300 px-2.5 py-1 text-xs font-medium text-red-500 transition-colors hover:bg-red-50 dark:border-red-400/60 dark:text-red-200 dark:hover:bg-red-900/60"
                      onClick={() => openActionModal(act, p)}
                    >
                      <XCircle className="h-3.5 w-3.5 shrink-0" />
                      <span>Huỷ</span>
                    </button>
                  );
                }
                if (act === "commissionReceived") {
                  return (
                    <button
                      key={act}
                      type="button"
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 px-2.5 py-1 text-xs font-medium text-emerald-700 transition-colors hover:bg-emerald-50 dark:border-emerald-500/60 dark:text-emerald-300 dark:hover:bg-emerald-900/40"
                      onClick={() => openActionModal(act, p)}
                    >
                      <BadgeCheck className="h-3.5 w-3.5 shrink-0" />
                      <span>Đã nhận hoa hồng</span>
                    </button>
                  );
                }
                return null;
              })}
            </div>
          );
        },
      },
    ],
    []
  );

  const openCreate = () => {
    const firstPkg = activePackages[0];
    setFormCustomer(null);
    setForm({
      userID: "",
      customerVehicleID: 0,
      packageID: firstPkg?.packageID ?? 0,
      startDate: todayStr,
      vehicleValue: "",
    });
    setCreateOpen(true);
  };

  const handleSelectCustomer = (user: UserProfile) => {
    setFormCustomer(user);
    setForm((f) => ({ ...f, userID: user.userID, customerVehicleID: 0 }));
    setCustomerPickerOpen(false);
  };

  const isRatePackage = selectedPackage?.pricingMethod === "Rate";
  const parsedVehicleValue = form.vehicleValue.trim()
    ? Number(form.vehicleValue)
    : null;
  const canSaveCreate =
    Boolean(form.userID) &&
    form.customerVehicleID > 0 &&
    form.packageID > 0 &&
    Boolean(form.startDate) &&
    (!isRatePackage ||
      (parsedVehicleValue != null &&
        Number.isFinite(parsedVehicleValue) &&
        parsedVehicleValue > 0));

  const saveCreate = async () => {
    if (!canSaveCreate) return;
    try {
      await createPolicy.mutateAsync({
        customerVehicleID: form.customerVehicleID,
        packageID: form.packageID,
        userID: form.userID,
        startDate: form.startDate,
        ...(isRatePackage && parsedVehicleValue != null
          ? { vehicleValue: parsedVehicleValue }
          : {}),
      });
      notify.success("Tạo yêu cầu mua bảo hiểm hộ khách thành công.");
      setCreateOpen(false);
    } catch {
      // interceptor đã hiện toast lỗi
    }
  };

  const submitPaymentLink = async () => {
    if (!paymentLinkTarget) return;
    const errs = validatePaymentLink(paymentUrlInput);
    if (errs.paymentUrl) {
      setPaymentUrlError(errs.paymentUrl);
      return;
    }
    setPaymentUrlError(undefined);
    try {
      await sendPaymentLink.mutateAsync({
        id: paymentLinkTarget.policyID,
        body: { paymentUrl: paymentUrlInput.trim() },
      });
      notify.success("Đã gửi link thanh toán của hãng cho khách.");
      setPaymentLinkTarget(null);
    } catch {
      // interceptor đã hiện toast lỗi
    }
  };

  const submitIssue = async () => {
    if (!issueTarget) return;
    const parsedFinal =
      finalPremiumInput.trim() === "" ? null : Number(finalPremiumInput);
    const errs = validateIssueForm({
      insurerPolicyNumber,
      finalPremium: parsedFinal,
    });
    if (Object.keys(errs).length > 0) {
      setIssueErrors(errs);
      return;
    }
    setIssueErrors({});
    try {
      await issuePolicy.mutateAsync({
        id: issueTarget.policyID,
        body: {
          insurerPolicyNumber: insurerPolicyNumber.trim(),
          document: issueDocument,
          finalPremium: parsedFinal,
        },
      });
      notify.success("Đã phát hành hợp đồng thành công.");
      setIssueTarget(null);
    } catch {
      // interceptor đã hiện toast lỗi
    }
  };

  const submitReasonAction = async () => {
    if (!reasonAction) return;
    const errs = validateReason(reasonInput);
    if (errs.reason) {
      setReasonError(errs.reason);
      return;
    }
    setReasonError(undefined);
    try {
      if (reasonAction.mode === "reject") {
        await rejectPolicy.mutateAsync({
          id: reasonAction.policy.policyID,
          body: { reason: reasonInput.trim() },
        });
        notify.success("Đã ghi nhận hãng từ chối yêu cầu.");
      } else {
        await cancelPolicy.mutateAsync({
          id: reasonAction.policy.policyID,
          body: { reason: reasonInput.trim() },
        });
        notify.success("Đã huỷ hợp đồng bảo hiểm.");
      }
      setReasonAction(null);
    } catch {
      // interceptor đã hiện toast lỗi
    }
  };

  const confirmCommissionReceived = async () => {
    if (!commissionTarget) return;
    try {
      await markCommissionReceived.mutateAsync(commissionTarget.policyID);
      notify.success("Đã xác nhận nhận hoa hồng từ hãng.");
      setCommissionTarget(null);
    } catch {
      // interceptor đã hiện toast lỗi
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-slate-300 bg-white p-4 dark:border-slate-600 dark:bg-slate-900">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
              Hợp đồng bảo hiểm
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Theo dõi yêu cầu mua, gửi link thanh toán của hãng, phát hành hợp
              đồng và hoa hồng
            </p>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500"
            onClick={openCreate}
          >
            <Plus className="h-4 w-4" />
            <span>Tạo yêu cầu hộ khách</span>
          </button>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <CustomerPickerField
            label="Khách hàng"
            user={filterCustomer}
            placeholder="Tìm theo email / username / SĐT..."
            onPick={() => setFilterPickerOpen(true)}
            onClear={() => {
              setFilterCustomer(null);
              setPage(1);
            }}
          />
          <SelectField
            label="Trạng thái"
            value={status}
            placeholder="Tất cả"
            options={[
              { label: "Chờ xử lý", value: "Requested" },
              { label: "Chờ thanh toán cho hãng", value: "AwaitingPayment" },
              { label: "Đang hiệu lực", value: "Active" },
              { label: "Hết hạn", value: "Expired" },
              { label: "Đã huỷ", value: "Cancelled" },
              { label: "Hãng từ chối", value: "Rejected" },
            ]}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-700 dark:border-red-700 dark:bg-red-900/40 dark:text-red-200">
          Không lấy được danh sách hợp đồng bảo hiểm. Vui lòng thử lại.
        </div>
      ) : policies.length === 0 && !isLoading ? (
        <div className="rounded-xl border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900">
          <EmptyState
            title="Không có hợp đồng"
            description="Chưa có hợp đồng bảo hiểm phù hợp với bộ lọc hiện tại."
          />
        </div>
      ) : (
        <DataTable
          data={policies}
          columns={columns}
          loading={isLoading}
          getRowId={(row) => String(row.policyID)}
        />
      )}

      <div className="flex items-center justify-between rounded-xl border border-slate-300 bg-white p-3 text-sm dark:border-slate-600 dark:bg-slate-900">
        <span>
          Trang {data?.page ?? page} — {data?.totalCount ?? 0} kết quả
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Trước</span>
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-1.5 font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
            disabled={(data?.data.length ?? 0) < 20}
            onClick={() => setPage(page + 1)}
          >
            <span>Sau</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Modal tạo hộ khách */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Tạo yêu cầu mua bảo hiểm hộ khách"
        size="lg"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
              onClick={() => setCreateOpen(false)}
            >
              <X className="h-4 w-4" />
              <span>Huỷ</span>
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
              onClick={() => void saveCreate()}
              disabled={createPolicy.isPending || !canSaveCreate}
            >
              <Plus className="h-4 w-4" />
              <span>{createPolicy.isPending ? "Đang tạo..." : "Tạo yêu cầu"}</span>
            </button>
          </div>
        }
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <CustomerPickerField
              label="Khách hàng"
              user={formCustomer}
              placeholder="Chọn khách hàng (tìm theo email / username / SĐT)..."
              onPick={() => setCustomerPickerOpen(true)}
            />
          </div>

          <SelectField
            label="Xe của khách hàng"
            hidePlaceholder={vehicleOptions.length > 0}
            disabled={!formCustomer || vehicleOptions.length === 0}
            value={
              form.customerVehicleID ? String(form.customerVehicleID) : ""
            }
            placeholder={
              !formCustomer ? "Chọn khách hàng trước" : "Khách hàng chưa có xe"
            }
            options={vehicleOptions}
            onChange={(event) =>
              setForm({
                ...form,
                customerVehicleID: Number(event.target.value),
              })
            }
          />

          <SelectField
            label="Gói bảo hiểm"
            value={String(form.packageID || "")}
            placeholder="Chọn gói"
            options={packageOptions}
            onChange={(event) =>
              setForm({
                ...form,
                packageID: Number(event.target.value),
                vehicleValue: "",
              })
            }
          />

          <Input
            label="Ngày bắt đầu"
            type="date"
            value={form.startDate}
            onChange={(event) =>
              setForm({ ...form, startDate: event.target.value })
            }
          />

          {isRatePackage && (
            <Input
              label="Giá trị xe (VNĐ)"
              type="number"
              min={1}
              placeholder="Ví dụ: 800000000"
              value={form.vehicleValue}
              onChange={(event) =>
                setForm({ ...form, vehicleValue: event.target.value })
              }
            />
          )}

          {selectedPackage && (
            <div className="md:col-span-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm dark:border-blue-800 dark:bg-blue-900/40">
              {quoteLoading ? (
                <span className="text-blue-700 dark:text-blue-300">
                  Đang tính báo giá...
                </span>
              ) : quote ? (
                <div className="space-y-0.5 text-blue-900 dark:text-blue-100">
                  <div className="font-semibold">
                    Báo giá dự kiến: {formatCurrency(quote.premium)} /{" "}
                    {quote.duration_months} tháng
                  </div>
                  <div className="text-xs text-blue-700 dark:text-blue-300">
                    Số tiền bảo hiểm: {formatCurrency(quote.coverageAmount)} ·
                    Ngày kết thúc và phí do hệ thống tính tự động.
                  </div>
                </div>
              ) : isRatePackage ? (
                <span className="text-blue-700 dark:text-blue-300">
                  Nhập giá trị xe để xem báo giá dự kiến.
                </span>
              ) : null}
            </div>
          )}
        </div>
      </Modal>

      {/* Modal gửi link thanh toán */}
      <Modal
        open={Boolean(paymentLinkTarget)}
        onClose={() => setPaymentLinkTarget(null)}
        title="Gửi link thanh toán của hãng"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
              onClick={() => setPaymentLinkTarget(null)}
              disabled={sendPaymentLink.isPending}
            >
              <X className="h-4 w-4" />
              <span>Huỷ</span>
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:opacity-50 dark:bg-blue-600 dark:hover:bg-blue-500"
              onClick={() => void submitPaymentLink()}
              disabled={sendPaymentLink.isPending}
            >
              <Send className="h-4 w-4" />
              <span>{sendPaymentLink.isPending ? "Đang gửi..." : "Gửi link"}</span>
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Yêu cầu:{" "}
            <strong className="text-slate-900 dark:text-slate-100">
              {paymentLinkTarget?.policyNumber}
            </strong>
            . Khách sẽ thanh toán trực tiếp cho hãng qua đường dẫn này.
          </p>
          <Input
            label="Link thanh toán (URL)"
            type="url"
            placeholder="https://..."
            value={paymentUrlInput}
            error={paymentUrlError}
            onChange={(e) => {
              setPaymentUrlInput(e.target.value);
              setPaymentUrlError(undefined);
            }}
          />
        </div>
      </Modal>

      {/* Modal phát hành hợp đồng */}
      <Modal
        open={Boolean(issueTarget)}
        onClose={() => setIssueTarget(null)}
        title="Phát hành hợp đồng bảo hiểm"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
              onClick={() => setIssueTarget(null)}
              disabled={issuePolicy.isPending}
            >
              <X className="h-4 w-4" />
              <span>Huỷ</span>
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              onClick={() => void submitIssue()}
              disabled={issuePolicy.isPending}
            >
              <FileCheck2 className="h-4 w-4" />
              <span>{issuePolicy.isPending ? "Đang phát hành..." : "Phát hành"}</span>
            </button>
          </div>
        }
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Yêu cầu:{" "}
            <strong className="text-slate-900 dark:text-slate-100">
              {issueTarget?.policyNumber}
            </strong>{" "}
            — Phí báo giá:{" "}
            <strong>
              {formatCurrency(Number(issueTarget?.premiumAmount ?? 0))}
            </strong>
          </p>
          <Input
            label="Số hợp đồng do hãng cấp"
            required
            placeholder="Nhập số hợp đồng / GCN của hãng"
            value={insurerPolicyNumber}
            error={issueErrors.insurerPolicyNumber}
            onChange={(e) => {
              setInsurerPolicyNumber(e.target.value);
              setIssueErrors((prev) => ({
                ...prev,
                insurerPolicyNumber: undefined,
              }));
            }}
          />
          <Input
            label="Phí thực tế theo hoá đơn hãng (VNĐ)"
            type="number"
            min={1}
            value={finalPremiumInput}
            error={issueErrors.finalPremium}
            onChange={(e) => {
              setFinalPremiumInput(e.target.value);
              setIssueErrors((prev) => ({ ...prev, finalPremium: undefined }));
            }}
          />
          <label className="flex flex-col gap-1">
            <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
              Tệp giấy chứng nhận bảo hiểm (tuỳ chọn)
            </span>
            <input
              type="file"
              className="text-sm text-slate-700 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-1.5 file:text-xs file:font-medium file:text-slate-700 hover:file:bg-slate-200 dark:text-slate-200 dark:file:bg-slate-700 dark:file:text-slate-100 dark:hover:file:bg-slate-600"
              onChange={(e) => setIssueDocument(e.target.files?.[0] ?? null)}
            />
          </label>
        </div>
      </Modal>

      {/* Modal từ chối / huỷ kèm lý do */}
      <Modal
        open={Boolean(reasonAction)}
        onClose={() => setReasonAction(null)}
        title={
          reasonAction?.mode === "reject"
            ? "Ghi nhận hãng từ chối"
            : "Huỷ yêu cầu / hợp đồng bảo hiểm"
        }
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
              onClick={() => setReasonAction(null)}
              disabled={rejectPolicy.isPending || cancelPolicy.isPending}
            >
              <X className="h-4 w-4" />
              <span>Đóng</span>
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600 disabled:opacity-50 dark:bg-red-500 dark:hover:bg-red-400"
              onClick={() => void submitReasonAction()}
              disabled={rejectPolicy.isPending || cancelPolicy.isPending}
            >
              {reasonAction?.mode === "reject" ? (
                <Ban className="h-4 w-4" />
              ) : (
                <XCircle className="h-4 w-4" />
              )}
              <span>
                {rejectPolicy.isPending || cancelPolicy.isPending
                  ? "Đang xử lý..."
                  : reasonAction?.mode === "reject"
                    ? "Xác nhận từ chối"
                    : "Xác nhận huỷ"}
              </span>
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Mã yêu cầu:{" "}
            <strong className="text-slate-900 dark:text-slate-100">
              {reasonAction?.policy.policyNumber}
            </strong>
          </p>
          <div className="flex flex-col gap-1">
            <label
              htmlFor="policy-reason-textarea"
              className="text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Lý do <span className="text-red-500">*</span>
            </label>
            <textarea
              id="policy-reason-textarea"
              rows={3}
              value={reasonInput}
              onChange={(e) => {
                setReasonInput(e.target.value);
                setReasonError(undefined);
              }}
              placeholder="Nhập lý do chi tiết..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-600 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
            />
            {reasonError && (
              <span className="text-xs text-red-500 dark:text-red-200">
                {reasonError}
              </span>
            )}
          </div>
        </div>
      </Modal>

      {/* Modal xác nhận đã nhận hoa hồng */}
      <Modal
        open={Boolean(commissionTarget)}
        onClose={() => setCommissionTarget(null)}
        title="Xác nhận đã nhận hoa hồng"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
              onClick={() => setCommissionTarget(null)}
              disabled={markCommissionReceived.isPending}
            >
              <X className="h-4 w-4" />
              <span>Huỷ</span>
            </button>
            <button
              type="button"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50 dark:bg-emerald-600 dark:hover:bg-emerald-500"
              onClick={() => void confirmCommissionReceived()}
              disabled={markCommissionReceived.isPending}
            >
              <BadgeCheck className="h-4 w-4" />
              <span>
                {markCommissionReceived.isPending
                  ? "Đang lưu..."
                  : "Xác nhận đã nhận"}
              </span>
            </button>
          </div>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Xác nhận đã nhận hoa hồng{" "}
          <strong className="text-slate-900 dark:text-slate-100">
            {commissionTarget?.commissionAmount != null
              ? formatCurrency(commissionTarget.commissionAmount)
              : ""}
          </strong>{" "}
          từ hãng cho hợp đồng{" "}
          <strong className="text-slate-900 dark:text-slate-100">
            {commissionTarget?.insurerPolicyNumber ||
              commissionTarget?.policyNumber}
          </strong>
          ?
        </p>
      </Modal>

      <CustomerPickerModal
        open={customerPickerOpen}
        onSelect={handleSelectCustomer}
        onClose={() => setCustomerPickerOpen(false)}
      />

      <CustomerPickerModal
        open={filterPickerOpen}
        onSelect={(user) => {
          setFilterCustomer(user);
          setPage(1);
          setFilterPickerOpen(false);
        }}
        onClose={() => setFilterPickerOpen(false)}
      />
    </div>
  );
}
