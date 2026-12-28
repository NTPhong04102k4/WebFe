import { useState } from 'react'
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { PhoneCall,
  Car, ChevronDown, ChevronRight, LayoutDashboard, LogOut,
  Menu, Package, ShoppingBag, Users, Wrench, Shield, Star,
  UserCog, MapPin, X, Briefcase, Moon, Sun, Sparkles, TrendingUp, MessageSquare, Bell,
  Ticket, ScrollText, Bot,
} from 'lucide-react'
import { useAuthStore } from '@soldcars/shared/stores/authStore'
import { resolveAppTheme, useUiPreferenceStore } from '@soldcars/shared/stores/uiStore'
import { notify } from "@ntphong04102k4/core-sdk"
import api from '@soldcars/shared/services/api/axiosInstance'
import { CANCEL_FOLLOWUP_ROLES, FINANCE_ROLES, INSURANCE_ROLES, SCHEDULE_ROLES } from "@soldcars/shared/common/utils/roles"
import { NotificationBell } from './NotificationBell'

interface NavChildItem {
  label: string
  to: string
  adminOnly?: boolean
  /** Chỉ nhân viên nghiệp vụ (không gồm Admin/SuperAdmin). */
  staffOnly?: boolean
  /** Chỉ hiện với các role này (role chính trong token). */
  roles?: readonly string[]
}

interface NavItem {
  label: string
  icon: React.ReactNode
  to?: string
  children?: NavChildItem[]
  superAdminOnly?: boolean
  adminOnly?: boolean
  /** Chỉ nhân viên nghiệp vụ: Admin/SuperAdmin không tham gia nghiệp vụ nên không thấy. */
  staffOnly?: boolean
  /** Chỉ hiện với các role này (role chính trong token). */
  roles?: string[]
}

const navItems: NavItem[] = [
  { label: 'Dashboard', icon: <LayoutDashboard className="h-4 w-4" />, to: '/admin/dashboard' },
  {
    label: 'Quản lý xe',
    icon: <Car className="h-4 w-4" />,
    children: [
      { label: 'Danh sách xe', to: '/admin/cars' },
      { label: 'Thương hiệu', to: '/admin/brands' },
      { label: 'Loại thân xe', to: '/admin/body-types' },
    ],
  },
  {
    label: 'Phụ kiện',
    icon: <Package className="h-4 w-4" />,
    children: [
      { label: 'Danh sách phụ kiện', to: '/admin/accessories' },
      { label: 'Danh mục', to: '/admin/categories' },
    ],
  },
  { label: 'Địa điểm', icon: <MapPin className="h-4 w-4" />, to: '/admin/locations' },
  { label: 'Đơn hàng', icon: <ShoppingBag className="h-4 w-4" />, to: '/admin/orders' },
  { label: 'Khách tự huỷ', icon: <PhoneCall className="h-4 w-4" />, to: '/admin/orders/cancel-followups', staffOnly: true, roles: [...CANCEL_FOLLOWUP_ROLES] },
  { label: 'Người dùng', icon: <Users className="h-4 w-4" />, to: '/admin/users' },
  {
    label: 'Nhân sự (HR)',
    icon: <Briefcase className="h-4 w-4" />,
    children: [
      { label: 'Kỹ thuật viên', to: '/admin/hr/technicians', adminOnly: true },
      { label: 'Cấp bậc', to: '/admin/hr/levels', adminOnly: true },
      { label: 'Kỹ năng', to: '/admin/hr/skills', adminOnly: true },
      { label: 'Bảng lương', to: '/admin/hr/payroll', adminOnly: true },
      { label: 'Hồ sơ KTV của tôi', to: '/admin/hr/my-profile' },
    ],
  },
  {
    label: 'Bảo hiểm',
    icon: <Shield className="h-4 w-4" />,
    children: [
      // Admin quản lý đối tác & gói; nhân viên xử lý hợp đồng & chuyển hồ sơ bồi thường
      { label: 'Công ty BH', to: '/admin/insurance/companies', adminOnly: true },
      { label: 'Gói BH', to: '/admin/insurance/packages', adminOnly: true },
      // QĐ-02 Q4: chỉ Sales, Cố vấn dịch vụ, SalesManager (server lọc theo chi nhánh hợp đồng)
      { label: 'Hợp đồng', to: '/admin/insurance/policies', staffOnly: true, roles: INSURANCE_ROLES },
      { label: 'Bồi thường', to: '/admin/insurance/claims', staffOnly: true, roles: INSURANCE_ROLES },
    ],
  },
  {
    label: 'Xưởng dịch vụ',
    icon: <Wrench className="h-4 w-4" />,
    children: [
      { label: 'Lịch hẹn', to: '/admin/workshop/appointments', staffOnly: true },
      { label: 'Xe khách hàng', to: '/admin/workshop/vehicles', staffOnly: true },
      { label: 'Phiếu công việc', to: '/admin/workshop/work-orders', staffOnly: true },
      // QĐ-14: lịch kỹ thuật viên theo giờ công
      { label: 'Lịch kỹ thuật viên', to: '/admin/workshop/schedule', staffOnly: true, roles: SCHEDULE_ROLES },
      // QĐ-32: Admin/SuperAdmin nhập ngày nghỉ toàn chuỗi
      { label: 'Ngày nghỉ', to: '/admin/workshop/schedule?tab=holidays', adminOnly: true },
      { label: 'Danh mục dịch vụ', to: '/admin/workshop/services' },
    ],
  },
  { label: 'Đánh giá', icon: <Star className="h-4 w-4" />, to: '/admin/reviews', adminOnly: true },
  { label: 'Hỗ trợ (Chat)', icon: <MessageSquare className="h-4 w-4" />, to: '/admin/support', staffOnly: true },
  { label: 'Thu Chi', icon: <TrendingUp className="h-4 w-4" />, to: '/admin/finance', roles: [...FINANCE_ROLES] },
  {
    label: 'Premium',
    icon: <Sparkles className="h-4 w-4" />,
    children: [
      { label: 'Gói Premium', to: '/admin/premium-plans' },
      { label: 'Đăng ký của KH', to: '/admin/subscriptions' },
    ],
  },
  { label: 'Broadcast', icon: <Bell className="h-4 w-4" />, to: '/admin/broadcast', adminOnly: true },
  { label: 'Khách quan tâm', icon: <UserCog className="h-4 w-4" />, to: '/admin/car-inquiries', staffOnly: true },
  { label: 'Mã giảm giá', icon: <Ticket className="h-4 w-4" />, to: '/admin/promo-codes', adminOnly: true },
  { label: 'Kho tri thức AI', icon: <Bot className="h-4 w-4" />, to: '/admin/ai-knowledge', adminOnly: true },
  { label: 'Nhật ký hệ thống', icon: <ScrollText className="h-4 w-4" />, to: '/admin/audit-logs', adminOnly: true },
  {
    label: 'Quản lý Staff',
    icon: <UserCog className="h-4 w-4" />,
    to: '/admin/staff',
    adminOnly: true,
  },
]

function SidebarItem({
  item,
  isSuperAdmin,
  isAdmin,
  isStaff,
  role,
}: {
  item: NavItem
  isSuperAdmin: boolean
  isAdmin: boolean
  isStaff: boolean
  role: string | undefined
}) {
  const location = useLocation()
  const [open, setOpen] = useState(() =>
    item.children?.some((c) => location.pathname.startsWith(c.to)) ?? false
  )

  if (item.superAdminOnly && !isSuperAdmin) return null
  if (item.adminOnly && !isAdmin) return null
  if (item.staffOnly && !isStaff) return null
  if (item.roles && !(role && item.roles.includes(role))) return null

  if (item.children) {
    const visibleChildren = item.children.filter(
      (c) => (!c.adminOnly || isAdmin) && (!c.staffOnly || isStaff) && (!c.roles || (!!role && c.roles.includes(role)))
    )
    if (visibleChildren.length === 0) return null

    const isActive = visibleChildren.some((c) => location.pathname.startsWith(c.to))
    return (
      <div>
        <button
          onClick={() => setOpen(!open)}
          className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            isActive
              ? 'bg-blue-50 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
          }`}
        >
          <span className="flex items-center gap-3">
            {item.icon}
            {item.label}
          </span>
          {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
        </button>
        {open && (
          <div className="ml-7 mt-0.5 space-y-0.5">
            {visibleChildren.map((child) => (
              <Link
                key={child.to}
                to={child.to}
                className={`block rounded-lg px-3 py-1.5 text-sm transition-colors ${
                  location.pathname === child.to
                    ? 'bg-blue-600 font-medium text-white dark:bg-blue-600 dark:text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
                }`}
              >
                {child.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    )
  }

  return (
    <Link
      to={item.to!}
      className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
        location.pathname === item.to
          ? 'bg-blue-600 text-white dark:bg-blue-600 dark:text-white'
          : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100'
      }`}
    >
      {item.icon}
      {item.label}
    </Link>
  )
}

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const { user, logout, accessToken, isSuperAdmin, isAdmin, isStaff } = useAuthStore()
  const theme = useUiPreferenceStore((state) => state.theme)
  const toggleTheme = useUiPreferenceStore((state) => state.toggleTheme)
  const isDarkTheme = resolveAppTheme(theme) === 'dark'
  const navigate = useNavigate()

  const handleLogout = async () => {
    try {
      if (accessToken) {
        // Refresh token nằm trong cookie HttpOnly, backend tự đọc và thu hồi (QĐ-35).
        await api.post('/auth/logout', {})
      }
    } catch {
      // ignore
    } finally {
      logout()
      notify.success('Đã đăng xuất')
      navigate('/auth/admin/login')
    }
  }

  const sidebar = (
    <div className="flex h-full flex-col">
      {/* Brand */}
      <div className="flex h-16 items-center gap-2 border-b border-slate-300 px-4 dark:border-slate-600">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600">
          <Car className="h-4 w-4 text-white" />
        </div>
        <span className="font-bold text-slate-800 dark:text-slate-100">SoldCars Admin</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {navItems.map((item) => (
          <SidebarItem
            key={item.label}
            item={item}
            isSuperAdmin={isSuperAdmin()}
            isAdmin={isAdmin()}
            isStaff={isStaff()}
            role={user?.role}
          />
        ))}
      </nav>

      {/* User info */}
      <div className="border-t border-slate-300 p-3 dark:border-slate-600">
        <div className="mb-2 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800">
          <div className="text-xs font-medium text-slate-800 truncate dark:text-slate-100">{user?.fullName || user?.username}</div>
          <div className="text-xs text-slate-600 dark:text-slate-300">{user?.role}</div>
        </div>
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-500 transition-colors hover:bg-red-50 dark:text-red-200 dark:hover:bg-red-900/60"
        >
          <LogOut className="h-4 w-4" /> Đăng xuất
        </button>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-slate-100 dark:bg-slate-900">
      {/* Desktop sidebar */}
      <aside className="hidden w-60 flex-shrink-0 border-r border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900 lg:block">
        {sidebar}
      </aside>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="absolute left-0 top-0 h-full w-60 bg-white shadow-xl dark:bg-slate-900">
            <button
              className="absolute right-3 top-3 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="h-4 w-4" />
            </button>
            {sidebar}
          </aside>
        </div>
      )}

      {/* Main */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Topbar */}
        <header className="flex h-16 items-center justify-between border-b border-slate-300 bg-white px-4 dark:border-slate-600 dark:bg-slate-900 sm:px-6">
          <button
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </button>
          <div className="ml-auto flex items-center gap-3">
            {/* QĐ-45: chuông chỉ cho nhân viên nghiệp vụ (Admin/SuperAdmin không làm nghiệp vụ) */}
            <NotificationBell enabled={isStaff()} />
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-600/30 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700 dark:focus:ring-blue-300/30"
              aria-label={isDarkTheme ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              title={isDarkTheme ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            >
              {isDarkTheme ? (
                <>
                  <Sun className="h-4 w-4 text-amber-400" />
                  <span>Sáng</span>
                </>
              ) : (
                <>
                  <Moon className="h-4 w-4 text-slate-600" />
                  <span>Tối</span>
                </>
              )}
            </button>
            <span className="hidden text-sm text-slate-600 dark:text-slate-300 sm:block">
              Xin chào, <strong>{user?.fullName || user?.username}</strong>
            </span>
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600 text-sm font-bold dark:bg-blue-900 dark:text-blue-300">
              {(user?.fullName || user?.username || 'A')[0].toUpperCase()}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 text-slate-800 dark:text-slate-100 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
