import CustomerProtectedRoute from "@/components/auth/CustomerProtectedRoute";
import CustomerReviewsPage from "@/views/customer/Reviews";

export default function Page() {
  return (
    <CustomerProtectedRoute>
      <CustomerReviewsPage />
    </CustomerProtectedRoute>
  );
}
