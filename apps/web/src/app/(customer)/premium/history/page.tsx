import CustomerProtectedRoute from "@/components/auth/CustomerProtectedRoute";
import PremiumHistoryPage from "@/views/customer/Premium/PremiumHistory";

export default function Page() {
  return (
    <CustomerProtectedRoute>
      <PremiumHistoryPage />
    </CustomerProtectedRoute>
  );
}
