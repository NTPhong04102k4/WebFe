import { Suspense } from "react";
import LoadingSpinner from "@soldcars/shared/components/common/LoadingSpinner";
import CustomerProtectedRoute from "@/components/auth/CustomerProtectedRoute";
import CustomerAppointmentsPage from "@/views/customer/Appointments";

export default function Page() {
  return (
    <CustomerProtectedRoute>
      <Suspense
        fallback={
          <div className="flex min-h-[200px] items-center justify-center">
            <LoadingSpinner size="lg" />
          </div>
        }
      >
        <CustomerAppointmentsPage />
      </Suspense>
    </CustomerProtectedRoute>
  );
}
