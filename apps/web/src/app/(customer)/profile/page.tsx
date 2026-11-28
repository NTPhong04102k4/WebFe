import CustomerProtectedRoute from "@/components/auth/CustomerProtectedRoute";
import CustomerProfilePage from "@/views/customer/Profile";

export default function Page() {
  return (
    <CustomerProtectedRoute>
      <CustomerProfilePage />
    </CustomerProtectedRoute>
  );
}
