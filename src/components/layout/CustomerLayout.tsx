import { useEffect, useRef, useState } from "react";
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from "react-router-dom";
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
  Phone,
  Mail,
} from "lucide-react";
import { useAuthStore } from "@/stores/authStore";
import { useUnsavedChangesStore } from "@/stores/unsavedChangesStore";
import { useCart } from "@/hooks/useCart";
import { notify } from "@/components/core/Feedback/toast";
import { Modal, Input } from "@/components/core";
import api from "@/services/api/axiosInstance";
import { canAccessStaffBackend, getUserRoles } from "@/common/utils/roles";
import { isTokenExpired } from "@/services/decode";
import { API } from "@/services/api/endpoints";
import { useSendContactMutation } from "@/query/user/useUserQueries";

const HOTLINE = "1900 1234";
const HOTLINE_TEL = "+8419001234";

export default function CustomerLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const { user, logout, accessToken } = useAuthStore();
  const refreshToken = useAuthStore((s) => s.refreshToken);
  const setTokens = useAuthStore((s) => s.setTokens);

  const { totalCount: cartCount } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const mainRef = useRef<HTMLElement>(null);

  const isDirty = useUnsavedChangesStore((s) => s.isDirty);
  const dirtyMessage = useUnsavedChangesStore((s) => s.message);
  const setDirty = useUnsavedChangesStore((s) => s.setDirty);
  const [pendingNavigation, setPendingNavigation] = useState<string | null>(
    null,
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
      if (href === location.pathname + location.search) return;

      e.preventDefault();
      e.stopPropagation();
      setPendingNavigation(href);
    };
    document.addEventListener("click", handleClick, true);
    return () => document.removeEventListener("click", handleClick, true);
  }, [isDirty, location.pathname, location.search]);

  const handleConfirmLeave = () => {
    setDirty(false);
    const target = pendingNavigation;
    setPendingNavigation(null);
    if (target) navigate(target);
  };

  // Reset scroll về đầu trang mỗi khi chuyển route — <main> là vùng scroll riêng,
  // window.scrollTo không có tác dụng vì nó dùng overflow-y-auto
  useEffect(() => {
    mainRef.current?.scrollTo(0, 0);
  }, [location.pathname]);

  // Chạy một lần khi layout mount — nếu access token đã expire thì thử refresh
  // ngay, không đợi request đầu tiên bị 401
  const refreshAttempted = useRef(false);
  useEffect(() => {
    if (refreshAttempted.current) return;
    refreshAttempted.current = true;

    if (!accessToken || !isTokenExpired(accessToken)) return;

    if (!refreshToken) {
      logout();
      navigate("/auth/login", { replace: true });
      return;
    }

    api
      .post<{ access_token?: string; token?: string; refresh_token?: string }>(
        API.auth.refreshToken,
        { refreshToken },
      )
      .then((res) => {
        const newAccess = res.data.access_token ?? res.data.token ?? "";
        const newRefresh = res.data.refresh_token ?? refreshToken;
        if (newAccess) {
          setTokens(newAccess, newRefresh);
        } else {
          logout();
          navigate("/auth/login", { replace: true });
        }
      })
      .catch(() => {
        // Refresh thất bại — buộc đăng xuất để tránh dùng token cũ
        logout();
        notify.error("Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.");
        navigate("/auth/login", { replace: true });
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Redirect staff/admin về backend của họ ngay sau login
  useEffect(() => {
    if (canAccessStaffBackend(getUserRoles(user))) {
      navigate("/admin/dashboard", { replace: true });
    }
  }, [navigate, user]);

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
        const rToken = useAuthStore.getState().refreshToken;
        await api.post(API.auth.logout, { refreshToken: rToken });
      }
    } catch {
      // bỏ qua lỗi API — local state luôn được clear
    } finally {
      logout();
      notify.success("Đã đăng xuất");
      navigate("/");
    }
  };

  const navLinks = [
    { to: "/", label: "Trang chủ" },
    { to: "/cars", label: "Xe hơi" },
    { to: "/accessories", label: "Phụ kiện" },
    { to: "/appointments", label: "Dịch vụ" },
  ];

  // Liên hệ Sales — gửi email qua Brevo tới hộp thư sales (backend)
  const [contactOpen, setContactOpen] = useState(false);
  const [contactSubject, setContactSubject] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const sendContact = useSendContactMutation();

  const handleOpenContact = () => {
    if (!user) {
      navigate("/auth/login");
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
      },
    );
  };

  return (
    <div className="flex h-screen flex-col bg-slate-50 overflow-hidden">
      {/* Navbar */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 font-bold text-blue-700"
          >
            <Car className="h-6 w-6" />
            <span className="text-lg">SoldCars</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-6 md:flex">
            {navLinks.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors hover:text-blue-600 ${
                    isActive ? "text-blue-600" : "text-slate-600"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            {/* AI Chat */}
            <Link
              to="/ai-chat"
              className="hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-600 sm:block"
              title="AI Chatbot"
            >
              <Bot className="h-5 w-5" />
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              className="relative rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-600"
            >
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-blue-600 text-[10px] font-bold text-white">
                  {cartCount > 9 ? "9+" : cartCount}
                </span>
              )}
            </Link>

            {user ? (
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen((p) => !p)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  <User className="h-4 w-4" />
                  <span className="hidden sm:block">
                    {user.fullName || user.username}
                  </span>
                </button>
                {/* Dropdown */}
                {userMenuOpen && (
                  <div className="absolute right-0 top-full mt-1 w-48 rounded-xl border border-slate-200 bg-white py-1 shadow-lg z-50">
                    <Link
                      to="/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <User className="h-4 w-4" /> Hồ sơ cá nhân
                    </Link>
                    <Link
                      to="/account/garage"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <Car className="h-4 w-4" /> Xe của tôi
                    </Link>
                    <Link
                      to="/orders"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <ShoppingCart className="h-4 w-4" /> Đơn hàng của tôi
                    </Link>
                    <Link
                      to="/premium/history"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <Crown className="h-4 w-4 text-amber-500" /> Gói Premium
                    </Link>
                    <Link
                      to="/appointments"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <Car className="h-4 w-4" /> Lịch hẹn
                    </Link>
                    <Link
                      to="/chat"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      <MessageCircle className="h-4 w-4" /> Chat
                    </Link>
                    {(user.role === "Admin" || user.role === "SuperAdmin") && (
                      <Link
                        to="/admin/dashboard"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 text-sm text-blue-600 hover:bg-slate-50"
                      >
                        Trang quản trị
                      </Link>
                    )}
                    <hr className="my-1 border-slate-100" />
                    <button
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
                to="/auth/login"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700"
              >
                Đăng nhập
              </Link>
            )}

            {/* Mobile hamburger */}
            <button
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
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === "/"}
                onClick={() => setMenuOpen(false)}
                className={({ isActive }) =>
                  `block py-3 text-sm font-medium transition-colors hover:text-blue-600 ${
                    isActive ? "text-blue-600" : "text-slate-700"
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
          </div>
        )}
      </header>

      {/* Content */}
      <main
        ref={mainRef}
        className="flex-1 overflow-y-auto flex flex-col min-h-0"
      >
        <Outlet />

        {/* Footer — cuộn xuống cuối trang mới thấy */}
        <footer className="mt-auto border-t border-slate-200 bg-slate-900 text-slate-400">
          <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-3">
              <div>
                <div className="mb-3 flex items-center gap-2 text-white">
                  <Car className="h-5 w-5 text-blue-400" />
                  <span className="font-bold">SoldCars</span>
                </div>
                <p className="text-sm leading-relaxed">
                  Hệ thống mua bán xe hơi uy tín, chất lượng hàng đầu Việt Nam.
                </p>
                <a
                  href={`tel:${HOTLINE_TEL}`}
                  className="mt-3 flex items-center gap-2 text-sm hover:text-white"
                >
                  <Phone className="h-4 w-4 text-blue-400" />
                  Hotline: {HOTLINE}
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
                    <Link to="/cars" className="hover:text-white">
                      Xe hơi
                    </Link>
                  </li>
                  <li>
                    <Link to="/accessories" className="hover:text-white">
                      Phụ kiện
                    </Link>
                  </li>
                  <li>
                    <Link to="/appointments" className="hover:text-white">
                      Đặt lịch hẹn
                    </Link>
                  </li>
                </ul>
              </div>
              <div>
                <h4 className="mb-3 font-semibold text-white">Hỗ trợ</h4>
                <ul className="space-y-2 text-sm">
                  <li>
                    <Link to="/ai-chat" className="hover:text-white">
                      AI Chatbot
                    </Link>
                  </li>
                  <li>
                    <Link to="/chat" className="hover:text-white">
                      Chat trực tiếp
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
