import { Navigate } from 'react-router-dom'
import { useAuthStore } from '@/stores/authStore'
import { canAccessStaffBackend, getDefaultRouteForRoles, getUserRoles, normalizeRoles } from '@/common/utils/roles'
import { getRolesFromToken, isTokenExpired } from '@/services/decode'

interface Props {
  children: React.ReactNode
  roles?: string[]
  redirectTo?: string
}

export default function ProtectedRoute({ children, roles, redirectTo = '/auth/login' }: Props) {
  const accessToken = useAuthStore((s) => s.accessToken)
  const refreshToken = useAuthStore((s) => s.refreshToken)
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  const isExpired = !accessToken || isTokenExpired(accessToken)
  // Access token hết hạn nhưng còn refreshToken → coi như vẫn đăng nhập, để axios
  // interceptor tự silent-refresh ở request tiếp theo thay vì văng ra login ngay.
  const recoverable = isExpired && !!refreshToken

  if (!user || (isExpired && !recoverable)) {
    if (accessToken && isExpired) logout()
    return <Navigate to={redirectTo} replace />
  }

  const tokenRoles = getRolesFromToken(accessToken)
  const userRoles = tokenRoles.length > 0 ? tokenRoles : getUserRoles(user)
  const normalizedUserRoles = normalizeRoles(userRoles)

  if (!roles && canAccessStaffBackend(userRoles)) {
    return <Navigate to="/admin/dashboard" replace />
  }

  if (roles) {
    const allowedRoles = normalizeRoles(roles)
    const allowed = normalizedUserRoles.some((role) => allowedRoles.includes(role))
    if (!allowed) return <Navigate to={getDefaultRouteForRoles(userRoles)} replace />
  }

  return <>{children}</>
}
