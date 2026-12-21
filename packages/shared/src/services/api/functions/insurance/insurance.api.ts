import type { AxiosRequestConfig } from "axios";

import apiClient from "@soldcars/shared/services/api/axiosInstance";
import { API } from "../../endpoints";
import type { ApiRequestOptions } from "../../requestOptions";
import { withSignal } from "../../requestOptions";

import type {
  ClaimListResult,
  InsuranceClaimForwardRequest,
  InsuranceClaimRequest,
  InsuranceClaimStatusRequest,
  InsuranceClaimViewModel,
  InsuranceCompanyRequest,
  InsuranceCompanyViewModel,
  InsuranceIssueRequest,
  InsurancePackageRequest,
  InsurancePackageViewModel,
  InsurancePaymentLinkRequest,
  InsurancePolicyCreateResult,
  InsurancePolicyRequest,
  InsurancePolicyViewModel,
  InsuranceQuoteRequest,
  InsuranceQuoteViewModel,
  InsuranceReasonRequest,
  PolicyListResult,
} from "./insurance.types";
import type { OperationResult } from "@soldcars/shared/services/types/common.types";

function unwrapOperation<T>(payload: OperationResult<T>): T;
function unwrapOperation<T, U = T>(
  payload: T | OperationResult<U>
): Exclude<T, OperationResult<unknown>> | U;
function unwrapOperation<T, U = T>(payload: T | OperationResult<U>): T | U {
  if (payload && typeof payload === "object" && "data" in payload) {
    return (payload as OperationResult<U>).data as U;
  }
  return payload as T;
}

function companyFormData(body: InsuranceCompanyRequest): FormData {
  const fd = new FormData();
  fd.append("companyCode", body.companyCode);
  fd.append("companyName", body.companyName);
  fd.append("hotline", body.hotline ?? "");
  fd.append("email", body.email ?? "");
  fd.append("address", body.address ?? "");
  fd.append("website", body.website ?? "");
  fd.append("claimHotline", body.claimHotline ?? "");
  fd.append("claimUrl", body.claimUrl ?? "");
  fd.append("isActive", String(body.isActive));
  if (body.logo) fd.append("logo", body.logo);
  return fd;
}

function issueFormData(body: InsuranceIssueRequest): FormData {
  const fd = new FormData();
  fd.append("InsurerPolicyNumber", body.insurerPolicyNumber);
  if (body.document) {
    fd.append("Document", body.document);
  }
  if (body.finalPremium != null) {
    fd.append("FinalPremium", String(body.finalPremium));
  }
  return fd;
}

export const insuranceApi = {
  listCompanies: async (options?: ApiRequestOptions) => {
    const res = await apiClient.get<InsuranceCompanyViewModel[]>(
      API.insurance.companies,
      withSignal({}, options)
    );
    return res.data;
  },

  getCompany: async (id: number, options?: ApiRequestOptions) => {
    const res = await apiClient.get<InsuranceCompanyViewModel>(
      API.insurance.company(id),
      withSignal({}, options)
    );
    return res.data;
  },

  createCompany: async (
    body: InsuranceCompanyRequest,
    options?: ApiRequestOptions
  ) => {
    const res = await apiClient.post<
      InsuranceCompanyViewModel | OperationResult<number>
    >(API.insurance.companies, companyFormData(body), withSignal({}, options));
    return unwrapOperation(res.data);
  },

  updateCompany: async (
    id: number,
    body: InsuranceCompanyRequest,
    options?: ApiRequestOptions
  ) => {
    const res = await apiClient.put<InsuranceCompanyViewModel | OperationResult>(
      API.insurance.company(id),
      companyFormData(body),
      withSignal({}, options)
    );
    return unwrapOperation(res.data);
  },

  deleteCompany: async (id: number, options?: ApiRequestOptions) => {
    const res = await apiClient.delete<OperationResult>(
      API.insurance.company(id),
      withSignal({}, options)
    );
    return res.data;
  },

  listPackages: async (
    params?: { companyId?: number },
    options?: ApiRequestOptions
  ) => {
    const res = await apiClient.get<InsurancePackageViewModel[]>(
      API.insurance.packages,
      withSignal({ params: params ?? {} }, options)
    );
    return res.data;
  },

  getPackage: async (id: number, options?: ApiRequestOptions) => {
    const res = await apiClient.get<InsurancePackageViewModel>(
      API.insurance.package(id),
      withSignal({}, options)
    );
    return res.data;
  },

  quotePackage: async (
    body: InsuranceQuoteRequest,
    options?: ApiRequestOptions
  ) => {
    const config = {
      ...withSignal({}, options),
      suppressErrorToast: true,
    } as AxiosRequestConfig;
    const res = await apiClient.post<OperationResult<InsuranceQuoteViewModel>>(
      API.insurance.packageQuote,
      body,
      config
    );
    return unwrapOperation(res.data);
  },

  createPackage: async (body: InsurancePackageRequest) => {
    const res = await apiClient.post<
      InsurancePackageViewModel | OperationResult<number>
    >(API.insurance.packages, body);
    return unwrapOperation(res.data);
  },

  updatePackage: async (id: number, body: InsurancePackageRequest) => {
    const res = await apiClient.put<InsurancePackageViewModel | OperationResult>(
      API.insurance.package(id),
      body
    );
    return unwrapOperation(res.data);
  },

  deletePackage: async (id: number) => {
    const res = await apiClient.delete<OperationResult>(
      API.insurance.package(id)
    );
    return res.data;
  },

  listPolicies: async (
    params: {
      page?: number;
      pageSize?: number;
      userId?: string;
      status?: string;
    },
    options?: ApiRequestOptions
  ) => {
    const res = await apiClient.get<PolicyListResult>(
      API.insurance.policies,
      withSignal({ params }, options)
    );
    return res.data;
  },

  listExpiringPolicies: async (
    params: { withinDays: number },
    options?: ApiRequestOptions
  ) => {
    const res = await apiClient.get<InsurancePolicyViewModel[]>(
      API.insurance.policiesExpiring,
      withSignal({ params }, options)
    );
    return res.data;
  },

  getPolicy: async (id: number, options?: ApiRequestOptions) => {
    const res = await apiClient.get<InsurancePolicyViewModel>(
      API.insurance.policy(id),
      withSignal({}, options)
    );
    return res.data;
  },

  createPolicy: async (body: InsurancePolicyRequest) => {
    const res = await apiClient.post<
      InsurancePolicyCreateResult | OperationResult<InsurancePolicyCreateResult>
    >(API.insurance.policies, body);
    return unwrapOperation(res.data);
  },

  customerCancelPolicy: async (id: number) => {
    const res = await apiClient.post<OperationResult>(
      API.insurance.policyCancel(id),
      {}
    );
    return res.data;
  },

  sendPaymentLink: async (id: number, body: InsurancePaymentLinkRequest) => {
    const res = await apiClient.patch<OperationResult>(
      API.insurance.policyPaymentLink(id),
      body
    );
    return res.data;
  },

  issuePolicy: async (id: number, body: InsuranceIssueRequest) => {
    const res = await apiClient.patch<OperationResult>(
      API.insurance.policyIssue(id),
      issueFormData(body)
    );
    return res.data;
  },

  rejectPolicy: async (id: number, body: InsuranceReasonRequest) => {
    const res = await apiClient.patch<OperationResult>(
      API.insurance.policyReject(id),
      body
    );
    return res.data;
  },

  cancelPolicy: async (id: number, body: InsuranceReasonRequest) => {
    const res = await apiClient.patch<OperationResult>(
      API.insurance.policyCancel(id),
      body
    );
    return res.data;
  },

  markCommissionReceived: async (id: number) => {
    const res = await apiClient.patch<OperationResult>(
      API.insurance.policyCommissionReceived(id),
      {}
    );
    return res.data;
  },

  // ── Claims ──────────────────────────────────────────────────────────────────

  /** POST /insurance/claims — Authorized */
  createClaim: async (body: InsuranceClaimRequest) => {
    const res = await apiClient.post<
      | InsuranceClaimViewModel
      | OperationResult<{ claimID: number; claimNumber: string }>
    >(API.insurance.claims, body);
    return unwrapOperation(res.data);
  },

  /** GET /insurance/claims — Authorized */
  listClaims: async (
    params: { page?: number; pageSize?: number; status?: string },
    options?: ApiRequestOptions
  ) => {
    const res = await apiClient.get<ClaimListResult>(
      API.insurance.claims,
      withSignal({ params }, options)
    );
    return res.data;
  },

  /** POST /insurance/claims/{id}/cancel — Customer */
  customerCancelClaim: async (id: number) => {
    const res = await apiClient.post<OperationResult>(
      API.insurance.claimCancel(id),
      {}
    );
    return res.data;
  },

  /** PATCH /insurance/claims/{id}/forward — Admin,Staff */
  forwardClaim: async (id: number, body: InsuranceClaimForwardRequest) => {
    const res = await apiClient.patch<OperationResult>(
      API.insurance.claimForward(id),
      body
    );
    return res.data;
  },

  /** PATCH /insurance/claims/{id}/status — Admin,Staff */
  updateClaimStatus: async (id: number, body: InsuranceClaimStatusRequest) => {
    const res = await apiClient.patch<OperationResult>(
      API.insurance.claimStatus(id),
      body
    );
    return res.data;
  },
};
