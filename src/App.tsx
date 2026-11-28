import { useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import { useNavigate } from 'react-router-dom'
import AppRouter from '@/router'
import { useAuthStore } from '@/stores/authStore'
import { useCartUserSync } from '@/hooks/useCartUserSync'
import { useFcmToken } from '@/hooks/useFcmToken'
import { useAuthBootstrap } from '@/hooks/useAuthBootstrap'
import LoadingSpinner from '@/components/common/LoadingSpinner'

export default function App() {
  const navigate = useNavigate()
  const logout = useAuthStore((state) => state.logout)
  // Nếu accessToken (từ persist storage) đã hết hạn nhưng còn refreshToken hợp lệ,
  // chủ động refresh trước khi render route được bảo vệ — tránh văng login mỗi lần mở lại app.
  const authReady = useAuthBootstrap()

  useCartUserSync()
  useFcmToken()

  useEffect(() => {
    const handler = (event: Event) => {
      const detail = (event as CustomEvent<{ path?: string }>).detail
      logout()
      const loginPath = detail.path?.startsWith('/admin') ? '/auth/admin/login' : '/auth/login'
      navigate(loginPath, { replace: true })
    }
    window.addEventListener('auth:unauthorized', handler)
    return () => window.removeEventListener('auth:unauthorized', handler)
  }, [logout, navigate])

  if (!authReady) {
    return (
      <div className="flex h-screen w-screen items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    )
  }

  return (
    <>
      <AppRouter />
      <Toaster position="top-right" />
    </>
  )
}
