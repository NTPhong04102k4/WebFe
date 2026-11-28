import { Suspense } from "react";
import LoadingSpinner from "@soldcars/shared/components/common/LoadingSpinner";
import WorkOrdersPage from "@/views/account/work-orders/WorkOrdersPage";

export default function Page() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[200px] items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      }
    >
      <WorkOrdersPage />
    </Suspense>
  );
}
