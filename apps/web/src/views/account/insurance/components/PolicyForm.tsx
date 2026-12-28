import type { FormEvent } from "react";

import { Input, Select, type SelectOption } from "@ntphong04102k4/core-sdk";
import { formatCurrency } from "@soldcars/shared/common/utils/formatCurrency";
import {
  packageTypeLabel,
  pricingDescription,
} from "@soldcars/shared/common/utils/insuranceStatus";
import type {
  InsurancePackageViewModel,
  InsuranceQuoteViewModel,
} from "@soldcars/shared/services/api/functions/insurance/insurance.types";

import type { PolicyRequestField } from "../insuranceForm";
import type { PolicyFormState } from "../useInsuranceHandler";
import shell from "../../account-shell.module.scss";

type Props = {
  form: PolicyFormState;
  errors: Partial<Record<PolicyRequestField, string>>;
  submitError: string | null;
  vehicleOptions: SelectOption[];
  packageOptions: SelectOption[];
  locationOptions: SelectOption[];
  selectedPackage: InsurancePackageViewModel | null;
  quote: InsuranceQuoteViewModel | undefined;
  quoteLoading: boolean;
  quoteError: string | null;
  isPending: boolean;
  onFieldChange: <K extends keyof PolicyFormState>(
    field: K,
    value: PolicyFormState[K]
  ) => void;
  onSubmit: () => Promise<void>;
};

export function PolicyFormPanel({
  form,
  errors,
  submitError,
  vehicleOptions,
  packageOptions,
  locationOptions,
  selectedPackage,
  quote,
  quoteLoading,
  quoteError,
  isPending,
  onFieldChange,
  onSubmit,
}: Props) {
  const isRatePackage = selectedPackage?.pricingMethod === "Rate";

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void onSubmit();
  };

  return (
    <div className={shell.card}>
      <h3 className={shell.title} style={{ fontSize: "1rem" }}>
        Gửi yêu cầu mua bảo hiểm
      </h3>
      <form onSubmit={handleSubmit} noValidate>
        <div className={shell.grid}>
          <Select
            label="Xe trong garage"
            required
            options={vehicleOptions}
            placeholder={
              vehicleOptions.length > 0
                ? "— Chọn xe của bạn —"
                : "Chưa có xe trong garage"
            }
            value={form.customerVehicleID ? String(form.customerVehicleID) : ""}
            error={errors.customerVehicleID}
            onChange={(e) =>
              onFieldChange("customerVehicleID", Number(e.target.value) || 0)
            }
          />
          <Select
            label="Gói bảo hiểm"
            required
            options={packageOptions}
            placeholder="— Chọn gói bảo hiểm —"
            value={form.packageID ? String(form.packageID) : ""}
            error={errors.packageID}
            onChange={(e) =>
              onFieldChange("packageID", Number(e.target.value) || 0)
            }
          />
          <Select
            label="Chi nhánh phụ trách"
            required
            options={locationOptions}
            placeholder="— Chọn showroom hoặc xưởng —"
            value={form.locationID ? String(form.locationID) : ""}
            error={errors.locationID}
            onChange={(e) =>
              onFieldChange("locationID", Number(e.target.value) || 0)
            }
          />
          <Input
            label="Ngày bắt đầu hiệu lực"
            required
            type="date"
            value={form.startDate}
            error={errors.startDate}
            onChange={(e) => onFieldChange("startDate", e.target.value)}
          />
          {isRatePackage && (
            <Input
              label="Giá trị xe khai báo (VNĐ)"
              required
              type="number"
              min={1}
              placeholder="Ví dụ: 800000000"
              value={form.vehicleValue}
              error={errors.vehicleValue}
              onChange={(e) => onFieldChange("vehicleValue", e.target.value)}
            />
          )}
        </div>

        {selectedPackage && (
          <div
            style={{
              marginTop: "1rem",
              padding: "0.9rem 1rem",
              borderRadius: "10px",
              background: "#f8fafc",
              border: "1px solid #e2e8f0",
              fontSize: "0.875rem",
              lineHeight: 1.55,
            }}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: "0.5rem",
                marginBottom: "0.35rem",
              }}
            >
              <strong>{selectedPackage.packageName}</strong>
              <span className={shell.badge}>
                {packageTypeLabel(selectedPackage.packageType)}
              </span>
              {selectedPackage.isCompulsory && (
                <span
                  className={shell.badge}
                  style={{ background: "#fef3c7", color: "#92400e" }}
                >
                  Bắt buộc
                </span>
              )}
            </div>
            <div style={{ color: "#475569" }}>
              Công ty bảo hiểm:{" "}
              <strong>{selectedPackage.companyName ?? "Đối tác"}</strong>
            </div>
            <div style={{ color: "#475569" }}>
              Số tiền bảo hiểm:{" "}
              <strong>{formatCurrency(selectedPackage.coverageAmount)}</strong>
            </div>
            <div style={{ color: "#475569" }}>
              Biểu phí: <strong>{pricingDescription(selectedPackage)}</strong> ·
              Thời hạn {selectedPackage.duration_months} tháng
            </div>
            {selectedPackage.description && (
              <p style={{ margin: "0.4rem 0 0", color: "#64748b" }}>
                {selectedPackage.description}
              </p>
            )}
          </div>
        )}

        {selectedPackage && (
          <div
            style={{
              marginTop: "0.85rem",
              padding: "0.85rem 1rem",
              borderRadius: "10px",
              background: "#eff6ff",
              border: "1px solid #bfdbfe",
              fontSize: "0.9rem",
            }}
          >
            {quoteLoading ? (
              <span style={{ color: "#1d4ed8" }}>Đang tính báo giá...</span>
            ) : quoteError ? (
              <span className={shell.err}>{quoteError}</span>
            ) : quote ? (
              <div>
                <div style={{ color: "#1e3a8a", fontWeight: 600 }}>
                  Phí bảo hiểm dự kiến:{" "}
                  <span style={{ fontSize: "1.05rem" }}>
                    {formatCurrency(quote.premium)}
                  </span>{" "}
                  / {quote.duration_months} tháng
                </div>
                <div style={{ fontSize: "0.8rem", color: "#3b82f6", marginTop: "0.2rem" }}>
                  Mức phí do hệ thống tính theo biểu phí của hãng. Bạn sẽ thanh toán trực tiếp cho công ty bảo hiểm khi nhân viên gửi đường dẫn thanh toán.
                </div>
              </div>
            ) : isRatePackage ? (
              <span style={{ color: "#1e40af" }}>
                Nhập giá trị xe để xem báo giá phí bảo hiểm dự kiến.
              </span>
            ) : null}
          </div>
        )}

        {submitError && (
          <p className={shell.err} style={{ marginTop: "0.75rem" }}>
            {submitError}
          </p>
        )}

        <div className={shell.btnRow} style={{ marginTop: "1rem" }}>
          <button
            type="submit"
            className={`${shell.btn} ${shell.primary}`}
            disabled={isPending}
          >
            {isPending ? "Đang gửi yêu cầu..." : "Gửi yêu cầu mua bảo hiểm"}
          </button>
        </div>
      </form>
    </div>
  );
}
