"use client";

import { Modal } from "@ntphong04102k4/core-sdk";

import { useInsuranceHandler } from "./useInsuranceHandler";
import { PolicyTable } from "./components/PolicyTable";
import { PolicyFormPanel } from "./components/PolicyForm";
import { ClaimFormModal, ClaimsPanel } from "./components/ClaimsPanel";
import shell from "../account-shell.module.scss";

export default function MyInsurancePage() {
  const h = useInsuranceHandler();

  return (
    <section>
      <h2 className={shell.title}>Bảo hiểm</h2>
      <p className={shell.sub}>
        SoldCars là kênh giới thiệu sản phẩm của công ty bảo hiểm đối tác. Bạn
        thanh toán phí trực tiếp cho công ty bảo hiểm; hợp đồng do công ty bảo
        hiểm phát hành.
      </p>

      <div
        className={shell.nav}
        style={{ border: "none", paddingBottom: 0, gap: "0.5rem" }}
      >
        <button
          type="button"
          className={`${shell.btn} ${shell.secondary}`}
          style={
            h.tab === "policies"
              ? {
                  background: "#eff6ff",
                  color: "#1d4ed8",
                  border: "1px solid #bfdbfe",
                }
              : undefined
          }
          onClick={() => h.setTab("policies")}
        >
          Hợp đồng
        </button>
        <button
          type="button"
          className={`${shell.btn} ${shell.secondary}`}
          style={
            h.tab === "new"
              ? {
                  background: "#eff6ff",
                  color: "#1d4ed8",
                  border: "1px solid #bfdbfe",
                }
              : undefined
          }
          onClick={() => h.setTab("new")}
        >
          Mua mới
        </button>
        <button
          type="button"
          className={`${shell.btn} ${shell.secondary}`}
          style={
            h.tab === "claims"
              ? {
                  background: "#eff6ff",
                  color: "#1d4ed8",
                  border: "1px solid #bfdbfe",
                }
              : undefined
          }
          onClick={() => h.setTab("claims")}
        >
          Bồi thường
        </button>
      </div>

      {h.tab === "policies" && (
        <>
          <h3 className={shell.title} style={{ fontSize: "1.05rem" }}>
            Hợp đồng của tôi
          </h3>
          {h.polError && (
            <div
              className={shell.card}
              style={{
                borderColor: "#fca5a5",
                background: "#fef2f2",
                color: "#991b1b",
              }}
            >
              {h.polError}
            </div>
          )}
          <PolicyTable
            data={h.policies}
            loading={h.polLoading}
            onRequestCancel={(p) => h.setCancelPolicyTarget(p)}
            onFileClaim={(p) => h.openClaimModal(p)}
          />
        </>
      )}

      {h.tab === "new" && (
        <PolicyFormPanel
          form={h.policyForm}
          errors={h.policyErrors}
          submitError={h.policySubmitError}
          vehicleOptions={h.vehicleOptions}
          packageOptions={h.packageOptions}
          locationOptions={h.locationOptions}
          selectedPackage={h.selectedPackage}
          quote={h.quote}
          quoteLoading={h.quoteLoading}
          quoteError={h.quoteError}
          isPending={h.isCreatingPolicy}
          onFieldChange={h.updatePolicyField}
          onSubmit={h.submitPolicy}
        />
      )}

      {h.tab === "claims" && (
        <ClaimsPanel
          claims={h.claims}
          loading={h.claimsLoading}
          error={h.claimsError}
          activePolicies={h.activePolicies}
          onOpenClaimModal={h.openClaimModal}
          onRequestCancelClaim={(c) => h.setCancelClaimTarget(c)}
        />
      )}

      <ClaimFormModal
        open={h.claimModalOpen}
        activePolicies={h.activePolicies}
        selectedPolicy={h.selectedClaimPolicy}
        form={h.claimForm}
        errors={h.claimErrors}
        submitError={h.claimSubmitError}
        isPending={h.isCreatingClaim}
        onClose={h.closeClaimModal}
        onFieldChange={h.updateClaimField}
        onSubmit={h.submitClaim}
      />

      <Modal
        open={Boolean(h.cancelPolicyTarget)}
        onClose={() => h.setCancelPolicyTarget(null)}
        title="Xác nhận huỷ yêu cầu mua bảo hiểm"
        footer={
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
            <button
              type="button"
              className={`${shell.btn} ${shell.secondary}`}
              onClick={() => h.setCancelPolicyTarget(null)}
              disabled={h.isCancellingPolicy}
            >
              Đóng
            </button>
            <button
              type="button"
              className={`${shell.btn} ${shell.danger}`}
              onClick={() => void h.confirmCancelPolicy()}
              disabled={h.isCancellingPolicy}
            >
              {h.isCancellingPolicy ? "Đang huỷ..." : "Xác nhận huỷ"}
            </button>
          </div>
        }
      >
        <p style={{ margin: 0, fontSize: "0.9rem", color: "#334155" }}>
          Bạn có chắc muốn huỷ yêu cầu{" "}
          <strong>{h.cancelPolicyTarget?.policyNumber}</strong> không?
        </p>
      </Modal>

      <Modal
        open={Boolean(h.cancelClaimTarget)}
        onClose={() => h.setCancelClaimTarget(null)}
        title="Xác nhận huỷ yêu cầu bồi thường"
        footer={
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.5rem" }}>
            <button
              type="button"
              className={`${shell.btn} ${shell.secondary}`}
              onClick={() => h.setCancelClaimTarget(null)}
              disabled={h.isCancellingClaim}
            >
              Đóng
            </button>
            <button
              type="button"
              className={`${shell.btn} ${shell.danger}`}
              onClick={() => void h.confirmCancelClaim()}
              disabled={h.isCancellingClaim}
            >
              {h.isCancellingClaim ? "Đang huỷ..." : "Xác nhận huỷ"}
            </button>
          </div>
        }
      >
        <p style={{ margin: 0, fontSize: "0.9rem", color: "#334155" }}>
          Bạn có chắc muốn huỷ yêu cầu bồi thường{" "}
          <strong>{h.cancelClaimTarget?.claimNumber}</strong> không?
        </p>
      </Modal>
    </section>
  );
}
