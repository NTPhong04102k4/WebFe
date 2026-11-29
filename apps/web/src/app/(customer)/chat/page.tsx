import dynamic from "next/dynamic";
import { LoadingSpinner } from "@ntphong04102k4/core-sdk";
import CustomerProtectedRoute from "@/components/auth/CustomerProtectedRoute";

const CustomerChatPage = dynamic(() => import("@/views/customer/Chat"), {
  ssr: false,
  loading: () => (
    <div className="flex min-h-[300px] items-center justify-center">
      <LoadingSpinner size="lg" />
    </div>
  ),
});

export default function Page() {
  return (
    <CustomerProtectedRoute>
      <CustomerChatPage />
    </CustomerProtectedRoute>
  );
}
