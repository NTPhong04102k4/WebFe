import CustomerProtectedRoute from "@/components/auth/CustomerProtectedRoute";
import CustomerOrderDetailPage from "@/views/customer/OrderDetail";

export default function Page() {
  return (
    <CustomerProtectedRoute>
      <CustomerOrderDetailPage />
    </CustomerProtectedRoute>
  );
}
