import type { ReactNode } from "react";
import CustomerProtectedRoute from "@/components/auth/CustomerProtectedRoute";
import AccountLayout from "@/views/account/AccountLayout";

export default function AccountGroupLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <CustomerProtectedRoute>
      <AccountLayout>{children}</AccountLayout>
    </CustomerProtectedRoute>
  );
}
