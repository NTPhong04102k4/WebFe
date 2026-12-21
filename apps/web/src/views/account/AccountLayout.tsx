"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import shell from "./account-shell.module.scss";

const links = [
  { to: "/account/garage", label: "Xe của tôi" },
  { to: "/orders", label: "Đơn hàng" },
  { to: "/appointments", label: "Lịch hẹn" },
  { to: "/account/work-orders", label: "Phiếu sửa chữa" },
  { to: "/account/insurance", label: "Bảo hiểm" },
  { to: "/account/loyalty", label: "Điểm thành viên" },
  { to: "/account/reviews", label: "Đánh giá" },
];

export default function AccountLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname() ?? "";

  return (
    <div className={shell.shell}>
      <h1 className={shell.title}>Tài khoản dịch vụ</h1>
      <p className={shell.sub}>
        Quản lý xe, lịch hẹn xưởng, phiếu công việc và bảo hiểm. Giao diện tối ưu
        cho điện thoại, máy tính bảng và màn hình lớn.
      </p>
      <nav className={shell.nav} aria-label="Tài khoản">
        {links.map(({ to, label }) => {
          const isActive = pathname === to || pathname.startsWith(`${to}/`);
          return (
            <Link
              key={to}
              href={to}
              className={`${shell.navLink} ${isActive ? shell.navLinkActive : ""}`}
            >
              {label}
            </Link>
          );
        })}
      </nav>
      {children}
    </div>
  );
}
