"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Car,
  ShoppingCart,
  User,
  LogOut,
  Menu,
  X,
  MessageCircle,
  Bot,
  Crown,
  Mail,
} from "lucide-react";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import { useUnsavedChangesStore } from "@soldcars/shared/stores/unsavedChangesStore";
import { useCart } from "@/hooks/useCart";
import { useHydrated } from "@/hooks/useHydrated";
import { notify, Input, Modal } from "@ntphong04102k4/core-sdk";
import api from "@soldcars/shared/services/api/axiosInstance";
import {
  canAccessStaffBackend,
  getUserRoles,
} from "@soldcars/shared/common/utils/roles";
import { API } from "@soldcars/shared/services/api/endpoints";
import { useSendContactMutation } from "@soldcars/shared/query/user/useUserQueries";
import {
  clearVoluntaryLogoutIfDifferent,
  markStaffRedirect,
  markVoluntaryLogout,
} from "@/lib/authTransition";
import { getAdminUrl } from "@/lib/navigation";
import { SITE } from "@/lib/site";


export default function CustomerLayout({ children }: { children: ReactNode }) {
  const hydrated = useHydrated();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const { user, logout, accessToken } = useAuthStore();

  const { totalCount: cartCount } = useCart();
  const router = useRouter();
  const pathname = usePathname() ?? "/";
  const mainRef = useRef<HTMLElement>(null);

  const effectiveUser = hydrated ? user : null;
  const effectiveCartCount = hydrated ? cartCount : 0;

  const isDirty = useUnsavedChangesStore((s) => s.isDirty);
  const dirtyMessage = useUnsavedChangesStore((s) => s.message);
  const setDirty = useUnsavedChangesStore((s) => s.setDirty);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(
    null
  );

  // Cảnh báo khi đóng/refresh tab nếu có thay đổi chưa lưu
  useEffect(() => {
    if (!isDirty) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [isDirty]);

  // Chặn điều hướng nội bộ (click vào Link) khi có thay đổi chưa lưu
  useEffect(() => {
    if (!isDirty) return;
    const handleClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement)?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || !href.startsWith("/")) return;
      const currentFull = `${pathname}${window.location.search}`;
      if (href === currentFull) return;

      e.preventDefault();
      e.stopPropagation();
      setPendingNavigation(href);
    };
    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [isDirty, pathname]);

  const handleConfirmLeave = () => {
    setDirty(false);
    const target = pendingNavigation;
    setPendingNavigation(null);
    if (target) router.push(target);
  };

  // Reset scroll về đầu trang mỗi khi chuyển route
  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
    clearVoluntaryLogoutIfDifferent(pathname);
  }, [pathname]);

  // Nếu Staff/Admin đang có phiên trên web khách → đăng xuất ở web rồi chuyển sang cổng Admin (không truyền token, không vòng lặp)
  useEffect(() => {
    if (!hydrated) return;
    if (canAccessStaffBackend(getUserRoles(user))) {
      markStaffRedirect();
      logout();
      window.location.replace(getAdminUrl("/auth/admin/login"));
    }
  }, [hydrated, user, logout]);

  // Click outside to close user menu dropdown
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        userMenuRef.current &&
        !userMenuRef.current.contains(e.target as Node)
      ) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  const handleLogout = async () => {
    try {
      if (accessToken) {
        // Refresh token nằm trong cookie HttpOnly, backend tự đọc và thu hồi (QĐ-35).
        await api.post(API.auth.logout, {});
      }
    } catch {
      // bỏ qua lỗi API — local state luôn được clear
    } finally {
      const currentPath =
        typeof window !== "undefined" ? window.location.pathname : pathname;
      markVoluntaryLogout(currentPath);
      logout();
      notify.success("Đã đăng xuất");
      router.push("/");
    }
  };

  const navLinks = [
    { to: "/", label: "Trang chủ" },
    { to: "/cars", label: "Xe hơi" },
    { to: "/accessories", label: "Phụ kiện" },
    { to: "/appointments", label: "Dịch vụ" },
  ];

  const isNavActive = (to: string) =>
    to === "/" ? pathname === "/" : pathname === to || pathname.startsWith(`${to}/`);

  // Liên hệ Sales — gửi email qua Brevo tới hộp thư sales (backend)
  const [contactOpen, setContactOpen] = useState(false);
  const [contactSubject, setContactSubject] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const sendContact = useSendContactMutation();

  const handleOpenContact = () => {
    if (!effectiveUser) {
      router.push("/auth/login");
      return;
    }
    setContactOpen(true);
  };

  const handleSendContact = () => {
    if (!contactSubject.trim() || !contactMessage.trim()) {
      notify.error("Vui lòng nhập đầy đủ tiêu đề và nội dung");
      return;
    }
    sendContact.mutate(
      { subject: contactSubject, message: contactMessage },
      {
        onSuccess: () => {
          notify.success("Đã gửi liên hệ, đội ngũ Sales sẽ phản hồi sớm");
          setContactOpen(false);
          setContactSubject("");
          setContactMessage("");
        },
      }
    );
  };

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-50">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 font-bold text-blue-700"
          >
            <Car className="h-6 w-6" />
            <span className="text-lg">SoldCars</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-6 md:flex">
            {navLinks.map((l) => (
              <Link
                key={l.to}
                href={l.to}
                className={`text-sm font-medium transition-colors hover:text-blue-600 ${
                  isNavActive(l.to) ? "text-blue-600" : "text-slate-600"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            {/* AI Chat */}
            <Link
              href="/ai-chat"
              className="hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-600 sm:block"
              title="AI Chatbot"
            >
              <Bot className="h-5 w-5" />
            </Link>

            {/* Cart */}
            <Link
              href="/cart"
              className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-600"
            >
              <ShoppingCart className="h-5 w-5" />
              {effectiveCartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                  {effectiveCartCount > 9 ? "9+" : effectiveCartCount}
                </span>
              )}
            </Link>

            {effectiveUser ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  type="button"
                  onClick={() => setUserMenuOpen((p) => !p)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <User className="h-4 w-4" />
                  <span className="hidden sm:block">
                    {effectiveUser.fullName || effectiveUser.username}
                  </span>
                </button>
                {/* Dropdown */}
                {userMenuOpen && (
                  <div className="absolute right-0 top-full z-50 mt-1 w-48 rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
                    <Link
                      href="/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <User className="h-4 w-4" /> Hồ sơ cá nhân
                    </Link>
                    <Link
                      href="/account/garage"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <Car className="h-4 w-4" /> Xe của tôi
                    </Link>
                    <Link
                      href="/orders"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <ShoppingCart className="h-4 w-4" /> Đơn hàng của tôi
                    </Link>
                    <Link
                      href="/premium/history"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <Crown className="h-4 w-4 text-amber-500" /> Gói Premium
                    </Link>
                    <Link
                      href="/appointments"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <Car className="h-4 w-4" /> Lịch hẹn
                    </Link>
                    <Link
                      href="/chat"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <MessageCircle className="h-4 w-4" /> Chat
                    </Link>
                    {(effectiveUser.role === "Admin" ||
                      effectiveUser.role === "SuperAdmin") && (
                      <a
                        href={getAdminUrl("/admin/dashboard")}
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-blue-600 hover:bg-slate-50"
                      >
                        Trang quản trị
                      </a>
                    )}
                    <hr className="my-1 border-slate-100" />
                    <button
                      type="button"
                      onClick={() => {
                        setUserMenuOpen(false);
                        handleLogout();
                      }}
                      className="flex w-full items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="h-4 w-4" /> Đăng xuất
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                href="/auth/login"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
              >
                Đăng nhập
              </Link>
            )}

            {/* Mobile hamburger */}
            <button
              type="button"
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 md:hidden"
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="border-t border-slate-100 bg-white px-4 pb-4 md:hidden">
            {navLinks.map((l) => (
              <Link
                key={l.to}
                href={l.to}
                onClick={() => setMenuOpen(false)}
                className={`block py-3 text-sm font-medium transition-colors hover:text-blue-600 ${
                  isNavActive(l.to) ? "text-blue-600" : "text-slate-700"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>
        )}
      </header>

      {/* Content */}
      <main
        ref={mainRef}
        className="flex min-h-0 flex-1 flex-col overflow-y-auto"
      >
        {children}

        {/* Footer — cuộn xuống cuối trang mới thấy */}
        <footer className="mt-auto border-t border-slate-200 bg-slate-900 text-slate-400">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <div className="mb-3 flex items-center gap-2 text-white">
                  <Car className="h-5 w-5 text-blue-400" />
                  <span className="font-bold">SoldCars</span>
                </div>
                <p className="text-sm leading-relaxed">
                  Hệ thống mua bán xe hơi uy tín, chất lượng hàng đầu Việt Nam.
                </p>
                <a
                  href={`mailto:${SITE.email}`}
                  className="mt-3 flex items-center gap-2 text-sm hover:text-white"
                >
                  <Mail className="h-4 w-4 text-blue-400" />
                  {SITE.email}
                </a>
                <button
                  type="button"
                  onClick={handleOpenContact}
                  className="mt-2 flex items-center gap-2 text-sm hover:text-white"
                >
                  <Mail className="h-4 w-4 text-blue-400" />
                  Liên hệ Sales
                </button>
              </div>
              <div>
                <h4 className="mb-3 font-semibold text-white">
                  Liên kết nhanh
                </h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <Link href="/cars" className="hover:text-white">
                      Xe hơi
                    </Link>
                  </li>
                  <li>
                    <Link href="/accessories" className="hover:text-white">
                      Phụ kiện
                    </Link>
                  </li>
                  <li>
                    <Link href="/appointments" className="hover:text-white">
                      Đặt lịch hẹn
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="mb-3 font-semibold text-white">Hỗ trợ</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <Link href="/ai-chat" className="hover:text-white">
                      AI Chatbot
                    </Link>
                  </li>
                  <li>
                    <Link href="/chat" className="hover:text-white">
                      Chat trực tiếp
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="mb-3 font-semibold text-white">Thông tin</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <Link href="/about" className="hover:text-white">
                      Về chúng tôi
                    </Link>
                  </li>
                  <li>
                    <Link href="/blog" className="hover:text-white">
                      Blog
                    </Link>
                  </li>
                  <li>
                    <Link href="/privacy" className="hover:text-white">
                      Chính sách quyền riêng tư
                    </Link>
                  </li>
                  <li>
                    <Link href="/terms" className="hover:text-white">
                      Điều khoản sử dụng
                    </Link>
                  </li>
                  <li>
                    <Link href="/data-deletion" className="hover:text-white">
                      Xóa dữ liệu
                    </Link>
                  </li>
                </ul>
              </div>
            </div>
            <div className="mt-8 border-t border-slate-700 pt-6 text-center text-xs">
              © {new Date().getFullYear()} SoldCars. All rights reserved.
            </div>
          </div>
        </footer>
      </main>

      {/* Modal liên hệ Sales — gửi email qua Brevo */}
      <Modal
        open={contactOpen}
        onClose={() => setContactOpen(false)}
        title="Liên hệ Sales"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setContactOpen(false)}
              className="rounded-lg px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Hủy
            </button>
            <button
              type="button"
              onClick={handleSendContact}
              disabled={sendContact.isPending}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {sendContact.isPending ? "Đang gửi..." : "Gửi liên hệ"}
            </button>
          </div>
        }
      >
        <div className="space-y-3">
          <Input
            label="Tiêu đề"
            required
            value={contactSubject}
            onChange={(e) => setContactSubject(e.target.value)}
            placeholder="Vd: Tư vấn xe SUV tầm giá 800tr"
          />
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-800">
              Nội dung <span className="text-red-500">*</span>
            </label>
            <textarea
              value={contactMessage}
              onChange={(e) => setContactMessage(e.target.value)}
              rows={5}
              placeholder="Mô tả nhu cầu của bạn..."
              className="w-full rounded-lg border-2 border-slate-400 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm outline-none transition placeholder:text-slate-500 focus:border-blue-600 focus:ring-2 focus:ring-blue-600/25"
            />
          </div>
        </div>
      </Modal>

      {/* Cảnh báo rời trang khi có thay đổi chưa lưu */}
      {pendingNavigation !== null && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPendingNavigation(null);
          }}
        >
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl">
            <h3 className="text-base font-semibold text-slate-900">
              Rời khỏi trang?
            </h3>
            <p className="mt-2 text-sm text-slate-500">{dirtyMessage}</p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingNavigation(null)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Tiếp tục chỉnh sửa
              </button>
              <button
                type="button"
                onClick={handleConfirmLeave}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Rời khỏi trang
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
