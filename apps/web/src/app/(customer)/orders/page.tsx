import CustomerProtectedRoute from "@/components/auth/CustomerProtectedRoute";
import CustomerOrdersPage from "@/views/customer/Orders";

export default function Page() {
  return (
    <CustomerProtectedRoute>
      <CustomerOrdersPage />
    </CustomerProtectedRoute>
  );
}
