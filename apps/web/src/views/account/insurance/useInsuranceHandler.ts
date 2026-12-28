import { useEffect, useMemo, useState } from "react";

import {
  useInsuranceClaimMutations,
  useInsuranceClaims,
  useInsuranceMutations,
  useInsurancePackages,
  useInsuranceQuote,
  useMyPolicies,
} from "@soldcars/shared/query/insurance/useInsuranceQueries";
import { useCustomerVehicles } from "@soldcars/shared/query/workshop/useWorkshopQueries";
import { useLocationList } from "@soldcars/shared/query/location/useLocationQueries";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import { notify, type SelectOption } from "@ntphong04102k4/core-sdk";
import type {
  InsuranceClaimViewModel,
  InsurancePackageViewModel,
  InsurancePolicyViewModel,
  InsuranceQuoteViewModel,
} from "@soldcars/shared/services/api/functions/insurance/insurance.types";
import {
  canFileClaim,
  packageTypeLabel,
  pricingDescription,
} from "@soldcars/shared/common/utils/insuranceStatus";
import {
  dateOnlyFromApi,
  toLocalDateString,
} from "@soldcars/shared/common/utils/localDate";
import { toFriendlyErrorMessage } from "@/lib/errorMessage";

import {
  validateClaimRequest,
  validatePolicyRequest,
  type ClaimRequestField,
  type PolicyRequestField,
} from "./insuranceForm";

export type InsuranceTab = "policies" | "new" | "claims";

export type PolicyFormState = {
  customerVehicleID: number;
  packageID: number;
  startDate: string;
  vehicleValue: string;
  /** QĐ-02 Q4: showroom hoặc xưởng phụ trách hợp đồng. */
  locationID: number;
};

export type ClaimFormState = {
  policyID: number;
  incidentDate: string;
  description: string;
  claimAmount: string;
};

function hasServerErrorMessage(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const res = (error as { response?: { data?: { success?: unknown; message?: unknown } } }).response;
  return Boolean(res?.data?.success === false && typeof res.data.message === "string" && res.data.message.trim());
}

export type InsuranceHandlerReturn = {
  tab: InsuranceTab;
  setTab: (t: InsuranceTab) => void;
  policies: InsurancePolicyViewModel[];
  activePolicies: InsurancePolicyViewModel[];
  polLoading: boolean;
  polError: string | null;
  claims: InsuranceClaimViewModel[];
  claimsLoading: boolean;
  claimsError: string | null;
  packages: InsurancePackageViewModel[];
  selectedPackage: InsurancePackageViewModel | null;
  vehicleOptions: SelectOption[];
  packageOptions: SelectOption[];
  locationOptions: SelectOption[];
  policyForm: PolicyFormState;
  policyErrors: Partial<Record<PolicyRequestField, string>>;
  policySubmitError: string | null;
  updatePolicyField: <K extends keyof PolicyFormState>(
    field: K,
    value: PolicyFormState[K]
  ) => void;
  quote: InsuranceQuoteViewModel | undefined;
  quoteLoading: boolean;
  quoteError: string | null;
  isCreatingPolicy: boolean;
  submitPolicy: () => Promise<void>;
  cancelPolicyTarget: InsurancePolicyViewModel | null;
  setCancelPolicyTarget: (p: InsurancePolicyViewModel | null) => void;
  isCancellingPolicy: boolean;
  confirmCancelPolicy: () => Promise<void>;
  claimModalOpen: boolean;
  claimForm: ClaimFormState;
  claimErrors: Partial<Record<ClaimRequestField, string>>;
  claimSubmitError: string | null;
  selectedClaimPolicy: InsurancePolicyViewModel | null;
  openClaimModal: (policy?: InsurancePolicyViewModel) => void;
  closeClaimModal: () => void;
  updateClaimField: <K extends keyof ClaimFormState>(
    field: K,
    value: ClaimFormState[K]
  ) => void;
  isCreatingClaim: boolean;
  submitClaim: () => Promise<void>;
  cancelClaimTarget: InsuranceClaimViewModel | null;
  setCancelClaimTarget: (c: InsuranceClaimViewModel | null) => void;
  isCancellingClaim: boolean;
  confirmCancelClaim: () => Promise<void>;
};

export function useInsuranceHandler(): InsuranceHandlerReturn {
  const user = useAuthStore((s) => s.user);
  const userID = user?.userUUID;
  const today = toLocalDateString(new Date());

  const [tab, setTab] = useState<InsuranceTab>("policies");

  const {
    data: polRes,
    isLoading: polLoading,
    error: polRawError,
  } = useMyPolicies(userID);
  const policies = useMemo(() => polRes?.data ?? [], [polRes]);

  const activePolicies = useMemo(
    () =>
      policies.filter((p) => canFileClaim(p.effectiveStatus || p.status)),
    [policies]
  );

  const {
    data: claimsRes,
    isLoading: claimsLoading,
    error: claimsRawError,
  } = useInsuranceClaims({ page: 1, pageSize: 50 }, Boolean(userID));
  const claims = useMemo(() => claimsRes?.data ?? [], [claimsRes]);

  const { data: vehiclesRes } = useCustomerVehicles({
    page: 1,
    pageSize: 100,
    userId: userID,
  });
  const vehicles = useMemo(() => vehiclesRes?.data ?? [], [vehiclesRes]);

  const { data: packages = [] } = useInsurancePackages(undefined);

  const { createPolicy, customerCancelPolicy } = useInsuranceMutations();
  const { createClaim, customerCancelClaim } = useInsuranceClaimMutations();

  // ── Policy form ─────────────────────────────────────────────────────────────
  const [policyForm, setPolicyForm] = useState<PolicyFormState>({
    customerVehicleID: 0,
    packageID: 0,
    startDate: today,
    vehicleValue: "",
    locationID: 0,
  });
  const [policyErrors, setPolicyErrors] = useState<
    Partial<Record<PolicyRequestField, string>>
  >({});
  const [policySubmitError, setPolicySubmitError] = useState<string | null>(
    null
  );

  const selectedPackage = useMemo(
    () => packages.find((p) => p.packageID === policyForm.packageID) ?? null,
    [packages, policyForm.packageID]
  );

  // Debounce 400ms khi đổi gói hoặc giá trị xe để gọi báo giá
  const [debouncedQuoteInput, setDebouncedQuoteInput] = useState<{
    packageID: number;
    pricingMethod: string | null;
    vehicleValue: number | null;
  }>({ packageID: 0, pricingMethod: null, vehicleValue: null });

  useEffect(() => {
    const parsedVal = policyForm.vehicleValue.trim()
      ? Number(policyForm.vehicleValue)
      : null;
    const validVal =
      parsedVal != null && Number.isFinite(parsedVal) && parsedVal > 0
        ? parsedVal
        : null;
    const pricingMethod = selectedPackage?.pricingMethod ?? null;

    const timer = window.setTimeout(() => {
      setDebouncedQuoteInput({
        packageID: policyForm.packageID,
        pricingMethod,
        vehicleValue: pricingMethod === "Rate" ? validVal : null,
      });
    }, 400);

    return () => window.clearTimeout(timer);
  }, [policyForm.packageID, policyForm.vehicleValue, selectedPackage]);

  const shouldFetchQuote =
    debouncedQuoteInput.packageID > 0 &&
    (debouncedQuoteInput.pricingMethod !== "Rate" ||
      (debouncedQuoteInput.vehicleValue != null &&
        debouncedQuoteInput.vehicleValue > 0));

  const {
    data: quote,
    isFetching: quoteLoading,
    error: quoteRawError,
  } = useInsuranceQuote(
    debouncedQuoteInput.packageID,
    debouncedQuoteInput.pricingMethod === "Rate"
      ? debouncedQuoteInput.vehicleValue
      : undefined,
    shouldFetchQuote
  );

  const vehicleOptions = useMemo<SelectOption[]>(
    () =>
      vehicles.map((v) => ({
        value: v.customerVehicleID,
        label: `${v.licensePlate || v.vin} · ${v.brandName ? `${v.brandName} ` : ""}${v.modelName}`,
      })),
    [vehicles]
  );

  // QĐ-02 Q4: chỉ showroom và xưởng nhận hồ sơ bảo hiểm
  const { data: locations = [] } = useLocationList();
  const locationOptions = useMemo<SelectOption[]>(
    () =>
      locations
        .filter((l) => l.locationType === "Store" || l.locationType === "Workshop")
        .map((l) => ({
          value: l.locationID,
          label: `${l.locationName}${l.city ? ` (${l.city})` : ""}`,
        })),
    [locations]
  );

  const packageOptions = useMemo<SelectOption[]>(
    () =>
      packages
        .filter((pk) => pk.isActive)
        .map((pk) => {
          const compulsory = pk.isCompulsory ? " [Bắt buộc]" : "";
          const typeLabel = packageTypeLabel(pk.packageType);
          return {
            value: pk.packageID,
            label: `${pk.companyName ?? "Hãng BH"} — ${pk.packageName} (${typeLabel})${compulsory} · ${pricingDescription(pk)}`,
          };
        }),
    [packages]
  );

  const updatePolicyField = <K extends keyof PolicyFormState>(
    field: K,
    value: PolicyFormState[K]
  ) => {
    setPolicyForm((prev) => ({
      ...prev,
      [field]: value,
      ...(field === "packageID" ? { vehicleValue: "" } : {}),
    }));
    setPolicyErrors((prev) => {
      if (!prev[field]) return prev;
      return { ...prev, [field]: undefined };
    });
    setPolicySubmitError(null);
  };

  const submitPolicy = async () => {
    const parsedVehicleValue = policyForm.vehicleValue.trim()
      ? Number(policyForm.vehicleValue)
      : null;

    const errors = validatePolicyRequest(
      {
        customerVehicleID: policyForm.customerVehicleID,
        packageID: policyForm.packageID,
        startDate: policyForm.startDate,
        pricingMethod: selectedPackage?.pricingMethod ?? null,
        vehicleValue: parsedVehicleValue,
        locationID: policyForm.locationID,
      },
      today
    );

    if (Object.keys(errors).length > 0) {
      setPolicyErrors(errors);
      return;
    }

    setPolicyErrors({});
    setPolicySubmitError(null);

    try {
      await createPolicy.mutateAsync({
        customerVehicleID: policyForm.customerVehicleID,
        packageID: policyForm.packageID,
        startDate: policyForm.startDate,
        locationID: policyForm.locationID,
        ...(selectedPackage?.pricingMethod === "Rate" &&
        parsedVehicleValue != null
          ? { vehicleValue: parsedVehicleValue }
          : {}),
      });
      notify.success("Đã gửi yêu cầu mua bảo hiểm thành công.");
      setPolicyForm({
        customerVehicleID: 0,
        packageID: 0,
        startDate: today,
        vehicleValue: "",
        locationID: 0,
      });
      setTab("policies");
    } catch (err) {
      const msg = toFriendlyErrorMessage(
        err,
        "Không thể gửi yêu cầu mua bảo hiểm. Vui lòng thử lại."
      );
      setPolicySubmitError(msg);
      if (!hasServerErrorMessage(err)) {
        notify.error(msg);
      }
    }
  };

  // ── Cancel policy modal ─────────────────────────────────────────────────────
  const [cancelPolicyTarget, setCancelPolicyTarget] =
    useState<InsurancePolicyViewModel | null>(null);

  const confirmCancelPolicy = async () => {
    if (!cancelPolicyTarget) return;
    try {
      await customerCancelPolicy.mutateAsync(cancelPolicyTarget.policyID);
      notify.success("Đã huỷ yêu cầu mua bảo hiểm.");
      setCancelPolicyTarget(null);
    } catch (err) {
      const msg = toFriendlyErrorMessage(
        err,
        "Không thể huỷ yêu cầu bảo hiểm. Vui lòng thử lại."
      );
      if (!hasServerErrorMessage(err)) {
        notify.error(msg);
      }
    }
  };

  // ── Claim modal & form ──────────────────────────────────────────────────────
  const [claimModalOpen, setClaimModalOpen] = useState(false);
  const [claimForm, setClaimForm] = useState<ClaimFormState>({
    policyID: 0,
    incidentDate: today,
    description: "",
    claimAmount: "",
  });
  const [claimErrors, setClaimErrors] = useState<
    Partial<Record<ClaimRequestField, string>>
  >({});
  const [claimSubmitError, setClaimSubmitError] = useState<string | null>(null);

  const selectedClaimPolicy = useMemo(
    () => policies.find((p) => p.policyID === claimForm.policyID) ?? null,
    [policies, claimForm.policyID]
  );

  const openClaimModal = (policy?: InsurancePolicyViewModel) => {
    const targetPolicy = policy ?? activePolicies[0] ?? null;
    setClaimForm({
      policyID: targetPolicy?.policyID ?? 0,
      incidentDate: today,
      description: "",
      claimAmount: "",
    });
    setClaimErrors({});
    setClaimSubmitError(null);
    setClaimModalOpen(true);
  };

  const closeClaimModal = () => {
    setClaimModalOpen(false);
    setClaimErrors({});
    setClaimSubmitError(null);
  };

  const updateClaimField = <K extends keyof ClaimFormState>(
    field: K,
    value: ClaimFormState[K]
  ) => {
    setClaimForm((prev) => ({ ...prev, [field]: value }));
    if (
      field === "incidentDate" ||
      field === "description" ||
      field === "claimAmount"
    ) {
      const errorField: ClaimRequestField = field;
      setClaimErrors((prev) =>
        prev[errorField] ? { ...prev, [errorField]: undefined } : prev
      );
    }
    setClaimSubmitError(null);
  };

  const submitClaim = async () => {
    if (!selectedClaimPolicy) {
      setClaimSubmitError("Vui lòng chọn hợp đồng đang hiệu lực.");
      return;
    }

    const parsedAmount =
      claimForm.claimAmount.trim() === ""
        ? 0
        : Number(claimForm.claimAmount);

    const errors = validateClaimRequest(
      {
        incidentDate: claimForm.incidentDate,
        description: claimForm.description,
        claimAmount: parsedAmount,
      },
      {
        startDate: dateOnlyFromApi(selectedClaimPolicy.startDate),
        endDate: dateOnlyFromApi(selectedClaimPolicy.endDate),
      },
      today
    );

    if (Object.keys(errors).length > 0) {
      setClaimErrors(errors);
      return;
    }

    setClaimErrors({});
    setClaimSubmitError(null);

    try {
      await createClaim.mutateAsync({
        policyID: selectedClaimPolicy.policyID,
        incidentDate: claimForm.incidentDate,
        description: claimForm.description.trim(),
        claimAmount: parsedAmount,
      });
      notify.success("Đã gửi yêu cầu bồi thường. SoldCars sẽ chuyển hồ sơ cho hãng.");
      closeClaimModal();
      setTab("claims");
    } catch (err) {
      const msg = toFriendlyErrorMessage(
        err,
        "Không thể gửi yêu cầu bồi thường. Vui lòng thử lại."
      );
      setClaimSubmitError(msg);
      if (!hasServerErrorMessage(err)) {
        notify.error(msg);
      }
    }
  };

  // ── Cancel claim modal ──────────────────────────────────────────────────────
  const [cancelClaimTarget, setCancelClaimTarget] =
    useState<InsuranceClaimViewModel | null>(null);

  const confirmCancelClaim = async () => {
    if (!cancelClaimTarget) return;
    try {
      await customerCancelClaim.mutateAsync(cancelClaimTarget.claimID);
      notify.success("Đã huỷ yêu cầu bồi thường.");
      setCancelClaimTarget(null);
    } catch (err) {
      const msg = toFriendlyErrorMessage(
        err,
        "Không thể huỷ yêu cầu bồi thường. Vui lòng thử lại."
      );
      if (!hasServerErrorMessage(err)) {
        notify.error(msg);
      }
    }
  };

  const polError = polRawError
    ? toFriendlyErrorMessage(
        polRawError,
        "Không tải được danh sách hợp đồng bảo hiểm."
      )
    : null;

  const claimsError = claimsRawError
    ? toFriendlyErrorMessage(
        claimsRawError,
        "Không tải được danh sách yêu cầu bồi thường."
      )
    : null;

  const quoteError =
    shouldFetchQuote && quoteRawError
      ? toFriendlyErrorMessage(
          quoteRawError,
          "Không lấy được báo giá từ hệ thống."
        )
      : null;

  return {
    tab,
    setTab,
    policies,
    activePolicies,
    polLoading,
    polError,
    claims,
    claimsLoading,
    claimsError,
    packages,
    selectedPackage,
    vehicleOptions,
    locationOptions,
    packageOptions,
    policyForm,
    policyErrors,
    policySubmitError,
    updatePolicyField,
    quote: shouldFetchQuote ? quote : undefined,
    quoteLoading: shouldFetchQuote && quoteLoading,
    quoteError,
    isCreatingPolicy: createPolicy.isPending,
    submitPolicy,
    cancelPolicyTarget,
    setCancelPolicyTarget,
    isCancellingPolicy: customerCancelPolicy.isPending,
    confirmCancelPolicy,
    claimModalOpen,
    claimForm,
    claimErrors,
    claimSubmitError,
    selectedClaimPolicy,
    openClaimModal,
    closeClaimModal,
    updateClaimField,
    isCreatingClaim: createClaim.isPending,
    submitClaim,
    cancelClaimTarget,
    setCancelClaimTarget,
    isCancellingClaim: customerCancelClaim.isPending,
    confirmCancelClaim,
  };
}
