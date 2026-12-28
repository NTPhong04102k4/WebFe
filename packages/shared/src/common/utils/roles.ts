import { getRolesFromToken } from '@soldcars/shared/services/decode'
import type { AuthUser } from '@soldcars/shared/stores/authStore'

/** Role names the backend may emit (JWT). */
export const ROLE = {
  SUPER_ADMIN: 'SuperAdmin',
  ADMIN: 'Admin',
  STAFF: 'Staff',
  CUSTOMER: 'Customer',
} as const

/**
 * Vai trò nghiệp vụ của nhân viên (khớp Common/Roles.cs + RoleTiers ở backend).
 * Backend cấp thêm claim "Staff" cho các role này; danh sách ở đây để FE không phụ thuộc
 * vào việc token cũ (trước thay đổi) có claim "Staff" hay chưa.
 */
export const STAFF_TIER_ROLES = [
  'Staff',
  'SalesManager',
  'WorkshopManager',
  'Sales',
  'ServiceAdvisor',
  'Accountant',
  'Receptionist',
  'Technician',
] as const

/** QĐ-02 Q2: xem báo cáo doanh thu bán hàng (Kế toán chỉ đọc, chi nhánh mình). */
export const SALES_REVENUE_ROLES = ['SalesManager', 'Accountant'] as const

/** QĐ-02 Q1: trang Tài chính; Quản lý xưởng chỉ thấy phần xưởng của chi nhánh mình. */
export const FINANCE_ROLES = [...SALES_REVENUE_ROLES, 'WorkshopManager'] as const

/** QĐ-02 Q4: bảo hiểm và bồi thường, trong chi nhánh của hợp đồng. */
export const INSURANCE_ROLES = ['SalesManager', 'Sales', 'ServiceAdvisor'] as const

/** QĐ-14 + ma trận QĐ-02: xem lịch kỹ thuật viên (SalesManager chỉ trụ sở, server kiểm thêm). */
export const SCHEDULE_ROLES = ['WorkshopManager', 'ServiceAdvisor', 'Technician', 'SalesManager'] as const

/** QĐ-15/33: Sales và Trưởng phòng KD chăm sóc khách tự huỷ đơn xe. */
export const CANCEL_FOLLOWUP_ROLES = ['Sales', 'SalesManager'] as const

export function canViewSalesRevenue(role: string | null | undefined): boolean {
  return !!role && (SALES_REVENUE_ROLES as readonly string[]).includes(role)
}

const STAFF_TIER = new Set(STAFF_TIER_ROLES.map((r) => r.toLowerCase()))

const STAFF_BACKEND = new Set(
  [ROLE.SUPER_ADMIN, ROLE.ADMIN, ...STAFF_TIER_ROLES].map((r) => r.toLowerCase())
)

/** Nhân viên nghiệp vụ hoặc quản lý (không gồm Admin/SuperAdmin/Customer). */
export function isStaffTierRole(role: string | null | undefined): boolean {
  return !!role && STAFF_TIER.has(role.trim().toLowerCase())
}

/**
 * Role chính từ claim JWT: backend có thể gửi mảng ["Sales","Staff"] — role thật luôn đứng đầu.
 * Không có claim → "Customer" (giữ hành vi cũ của decodeToken).
 */
export function primaryRoleFromClaim(claim: string | string[] | null | undefined): string {
  if (Array.isArray(claim)) {
    const first = claim.find((r) => typeof r === 'string' && r.trim() !== '')
    return first ?? ROLE.CUSTOMER
  }
  return typeof claim === 'string' && claim.trim() !== '' ? claim : ROLE.CUSTOMER
}

export function normalizeRoles(roles: string[]): string[] {
  return roles.map((r) => r.trim().toLowerCase())
}

export function getUserRoles(user: Pick<AuthUser, 'role'> | null | undefined): string[] {
  const role = user?.role
  if (!role) return []
  return [role]
}

/** Admin / SuperAdmin / Staff — GUI vận hành xưởng & bảo hiểm. */
export function canAccessStaffBackend(roles: string[]): boolean {
  const n = normalizeRoles(roles)
  return n.some((r) => STAFF_BACKEND.has(r))
}

export function isCustomerOnly(roles: string[]): boolean {
  const n = normalizeRoles(roles)
  return n.length === 0 || n.every((r) => r === ROLE.CUSTOMER.toLowerCase())
}

export function getDefaultRouteForRoles(roles: string[]): string {
  return canAccessStaffBackend(roles) ? '/admin/dashboard' : '/'
}

/** Customer-only (hoặc không có role staff) — dùng để ẩn link Staff. */
export function hasStaffBackendAccessFromToken(token: string | null): boolean {
  return canAccessStaffBackend(getRolesFromToken(token))
}

