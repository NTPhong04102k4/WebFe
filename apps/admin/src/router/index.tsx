import { FINANCE_ROLES, INSURANCE_ROLES, SCHEDULE_ROLES, CANCEL_FOLLOWUP_ROLES, STAFF_TIER_ROLES } from "@soldcars/shared/common/utils/roles";
import { lazy, Suspense, useEffect } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import AdminLayout from "@/components/layout/AdminLayout";
import AuthLayout from "@/components/layout/AuthLayout";
import ProtectedRoute from "@/components/common/ProtectedRoute";
import { LoadingSpinner } from "@ntphong04102k4/core-sdk";
import { ENV } from "@soldcars/shared/config/environment";

// ── Auth page ─────────────────────────────────────────────────────────────────
const AdminLoginPage = lazy(() => import("@/pages/auth/AdminLogin"));

// ── Admin pages ───────────────────────────────────────────────────────────────
const DashboardPage = lazy(() => import("@/pages/admin/dashboard/index"));
const AdminCarsPage = lazy(() => import("@/pages/admin/Cars"));
const AdminBrandsPage = lazy(() => import("@/pages/admin/Brands"));
const AdminBodyTypesPage = lazy(() => import("@/pages/admin/BodyTypes"));
const AdminAccessoriesPage = lazy(() => import("@/pages/admin/Accessories"));
const AdminCategoriesPage = lazy(() => import("@/pages/admin/Categories"));
const AdminLocationsPage = lazy(() => import("@/pages/admin/Locations"));
const AdminOrdersPage = lazy(() => import("@/pages/admin/Orders"));
const CancelFollowupsPage = lazy(() => import("@/pages/admin/Orders/CancelFollowups"));
const AdminUsersPage = lazy(() => import("@/pages/admin/Users"));
const TechniciansPage = lazy(() => import("@/pages/admin/HR/Technicians"));
const TechnicianLevelsPage = lazy(
  () => import("@/pages/admin/HR/TechnicianLevels")
);
const SkillsPage = lazy(() => import("@/pages/admin/HR/Skills"));
const PayrollPage = lazy(() => import("@/pages/admin/HR/Payroll"));
const MyTechnicianProfilePage = lazy(
  () => import("@/pages/admin/HR/MyTechnicianProfile")
);
const InsuranceCompaniesPage = lazy(
  () => import("@/pages/admin/Insurance/Companies")
);
const InsurancePackagesPage = lazy(
  () => import("@/pages/admin/Insurance/Packages")
);
const InsurancePoliciesPage = lazy(
  () => import("@/pages/admin/Insurance/Policies")
);
const InsuranceClaimsPage = lazy(
  () => import("@/pages/admin/Insurance/Claims")
);
const WorkshopAppointmentsPage = lazy(
  () => import("@/pages/admin/Workshop/Appointments")
);
const CustomerVehiclesPage = lazy(
  () => import("@/pages/admin/Workshop/CustomerVehicles")
);
const WorkOrdersPage = lazy(
  () => import("@/pages/admin/Workshop/WorkOrders")
);
const TechnicianSchedulePage = lazy(() => import("@/pages/admin/Workshop/Schedule"));
const ServiceCatalogPage = lazy(
  () => import("@/pages/admin/Workshop/Services")
);
const AdminReviewsPage = lazy(() => import("@/pages/admin/Reviews"));
const StaffPage = lazy(() => import("@/pages/admin/Staff/index"));
const AdminPremiumPlansPage = lazy(
  () => import("@/pages/admin/PremiumPlans/index")
);
const AdminSubscriptionsPage = lazy(
  () => import("@/pages/admin/Subscriptions/index")
);
const AdminFinancePage = lazy(() => import("@/pages/admin/Finance/index"));
const AdminSupportChatPage = lazy(
  () => import("@/pages/admin/SupportChat/index")
);
const AdminBroadcastPage = lazy(() => import("@/pages/admin/Broadcast/index"));
const AdminPromoCodesPage = lazy(() => import("@/pages/admin/PromoCodes"));
const AdminAiKnowledgePage = lazy(() => import("@/pages/admin/AiKnowledge"));
const AdminAuditLogsPage = lazy(() => import("@/pages/admin/AuditLogs"));
const AdminCarInquiriesPage = lazy(
  () => import("@/pages/admin/CarInquiries/index")
);

function Fallback() {
  return (
    <div className="flex min-h-[200px] items-center justify-center">
      <LoadingSpinner size="lg" />
    </div>
  );
}

function RedirectToWeb() {
  useEffect(() => {
    const webUrl = ENV.WEB_URL.replace(/\/+$/, "");
    const target = `${webUrl}${window.location.pathname}${window.location.search}`;
    window.location.replace(target);
  }, []);

  return (
    <div className="flex min-h-screen items-center justify-center">
      <LoadingSpinner size="lg" />
    </div>
  );
}

export default function AppRouter() {
  return (
    <Suspense fallback={<Fallback />}>
      <Routes>
        <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />

        {/* ── Admin Auth ────────────────────────────────────────── */}
        <Route path="auth" element={<AuthLayout />}>
          <Route path="admin/login" element={<AdminLoginPage />} />
          <Route path="*" element={<RedirectToWeb />} />
        </Route>

        {/* ── Admin ────────────────────────────────────────── */}
        <Route
          path="admin"
          element={
            <ProtectedRoute
              roles={["Admin", "SuperAdmin", "Staff"]}
              redirectTo="/auth/admin/login"
            >
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<DashboardPage />} />
          <Route path="cars" element={<AdminCarsPage />} />
          <Route path="brands" element={<AdminBrandsPage />} />
          <Route path="body-types" element={<AdminBodyTypesPage />} />
          <Route path="accessories" element={<AdminAccessoriesPage />} />
          <Route path="categories" element={<AdminCategoriesPage />} />
          <Route path="locations" element={<AdminLocationsPage />} />
          <Route path="orders" element={<AdminOrdersPage />} />
          <Route
            path="orders/cancel-followups"
            element={
              <ProtectedRoute roles={[...CANCEL_FOLLOWUP_ROLES]}>
                <CancelFollowupsPage />
              </ProtectedRoute>
            }
          />
          <Route path="users" element={<AdminUsersPage />} />

          {/* HR */}
          <Route
            path="hr/technicians"
            element={
              <ProtectedRoute roles={["Admin", "SuperAdmin"]}>
                <TechniciansPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="hr/levels"
            element={
              <ProtectedRoute roles={["Admin", "SuperAdmin"]}>
                <TechnicianLevelsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="hr/skills"
            element={
              <ProtectedRoute roles={["Admin", "SuperAdmin"]}>
                <SkillsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="hr/payroll"
            element={
              <ProtectedRoute roles={["Admin", "SuperAdmin"]}>
                <PayrollPage />
              </ProtectedRoute>
            }
          />
          <Route path="hr/my-profile" element={<MyTechnicianProfilePage />} />

          {/* Insurance */}
          <Route
            path="insurance/companies"
            element={
              <ProtectedRoute roles={["Admin", "SuperAdmin"]}>
                <InsuranceCompaniesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="insurance/packages"
            element={
              <ProtectedRoute roles={["Admin", "SuperAdmin"]}>
                <InsurancePackagesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="insurance/policies"
            element={
              <ProtectedRoute roles={[...INSURANCE_ROLES]}>
                <InsurancePoliciesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="insurance/claims"
            element={
              <ProtectedRoute roles={[...INSURANCE_ROLES]}>
                <InsuranceClaimsPage />
              </ProtectedRoute>
            }
          />

          {/* Workshop */}
          <Route
            path="workshop/appointments"
            element={
              <ProtectedRoute roles={[...STAFF_TIER_ROLES]}>
                <WorkshopAppointmentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="workshop/vehicles"
            element={
              <ProtectedRoute roles={[...STAFF_TIER_ROLES]}>
                <CustomerVehiclesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="workshop/work-orders"
            element={
              <ProtectedRoute roles={[...STAFF_TIER_ROLES]}>
                <WorkOrdersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="workshop/schedule"
            element={
              <ProtectedRoute roles={[...SCHEDULE_ROLES, "Admin", "SuperAdmin"]}>
                <TechnicianSchedulePage />
              </ProtectedRoute>
            }
          />
          <Route path="workshop/services" element={<ServiceCatalogPage />} />

          <Route
            path="reviews"
            element={
              <ProtectedRoute roles={["Admin", "SuperAdmin"]}>
                <AdminReviewsPage />
              </ProtectedRoute>
            }
          />
          <Route path="premium-plans" element={<AdminPremiumPlansPage />} />
          <Route path="subscriptions" element={<AdminSubscriptionsPage />} />
          <Route
            path="finance"
            element={
              <ProtectedRoute roles={[...FINANCE_ROLES]}>
                <AdminFinancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="support"
            element={
              <ProtectedRoute roles={[...STAFF_TIER_ROLES]}>
                <AdminSupportChatPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="broadcast"
            element={
              <ProtectedRoute roles={["Admin", "SuperAdmin"]}>
                <AdminBroadcastPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="car-inquiries"
            element={
              <ProtectedRoute roles={[...STAFF_TIER_ROLES]}>
                <AdminCarInquiriesPage />
              </ProtectedRoute>
            }
          />

          {/* Quản trị hệ thống: chỉ Admin/SuperAdmin */}
          <Route
            path="promo-codes"
            element={
              <ProtectedRoute roles={["Admin", "SuperAdmin"]}>
                <AdminPromoCodesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="ai-knowledge"
            element={
              <ProtectedRoute roles={["Admin", "SuperAdmin"]}>
                <AdminAiKnowledgePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="audit-logs"
            element={
              <ProtectedRoute roles={["Admin", "SuperAdmin"]}>
                <AdminAuditLogsPage />
              </ProtectedRoute>
            }
          />

          {/* Admin + SuperAdmin; khoá/xoá tài khoản chỉ SuperAdmin */}
          <Route
            path="staff"
            element={
              <ProtectedRoute roles={["Admin", "SuperAdmin"]}>
                <StaffPage />
              </ProtectedRoute>
            }
          />
        </Route>

        {/* Customer URLs & unknown paths -> redirect to web app */}
        <Route path="*" element={<RedirectToWeb />} />
      </Routes>
    </Suspense>
  );
}
