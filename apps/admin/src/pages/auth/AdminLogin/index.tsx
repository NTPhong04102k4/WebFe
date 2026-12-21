import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, ShieldCheck } from 'lucide-react'
import { notify } from "@ntphong04102k4/core-sdk"
import { useAuthQuery } from '@soldcars/shared/query/auth/useAuthQuery'
import { extractError } from '@soldcars/shared/common/utils/errorMessage'
import { canAccessStaffBackend } from '@soldcars/shared/common/utils/roles'
import { getRolesFromToken } from '@soldcars/shared/services/decode'
import { useAuthStore } from '@soldcars/shared/stores/authStore'
import { ENV } from '@soldcars/shared/config/environment'

const schema = z.object({
  username: z.string().min(1, 'Vui lòng nhập tên đăng nhập'),
  password: z.string().min(1, 'Vui lòng nhập mật khẩu'),
})

type FormData = z.infer<typeof schema>

export default function AdminLoginPage() {
  const [showPwd, setShowPwd] = useState(false)
  const { adminLoginAsync, isAdminLoginLoading } = useAuthQuery()
  const logout = useAuthStore((state) => state.logout)
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) })

  const onSubmit = async (values: FormData) => {
    try {
      const { data } = await adminLoginAsync(values)
      const roles = getRolesFromToken(data.token)

      if (!canAccessStaffBackend(roles)) {
        logout()
        notify.info('Tài khoản này không có quyền vào khu quản trị')
        return
      }

      notify.success(`Chào mừng, ${data.fullName ?? 'Admin'}!`)
      navigate('/admin/dashboard', { replace: true })
    } catch (err) {
      notify.error(extractError(err))
    }
  }

  return (
    <div>
      <div className="mb-4 flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/60">
          <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-300" />
        </div>
        <span className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-300">
          Cổng quản trị
        </span>
      </div>
      <h2 className="mb-1 text-2xl font-bold text-slate-800 dark:text-slate-100">Đăng nhập Admin</h2>
      <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">Dành cho Admin, SuperAdmin và Staff.</p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Username */}
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">Tên đăng nhập</label>
          <input
            {...register('username')}
            autoComplete="username"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 dark:focus:border-blue-400 dark:focus:ring-blue-900/40"
            placeholder="Nhập tên đăng nhập"
          />
          {errors.username && (
            <p className="mt-1 text-xs text-red-500 dark:text-red-200">{errors.username.message}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700 dark:text-slate-200">Mật khẩu</label>
          <div className="relative">
            <input
              {...register('password')}
              type={showPwd ? 'text' : 'password'}
              autoComplete="current-password"
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 pr-10 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:placeholder-slate-400 dark:focus:border-blue-400 dark:focus:ring-blue-900/40"
              placeholder="Nhập mật khẩu"
            />
            <button
              type="button"
              onClick={() => setShowPwd(!showPwd)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              aria-label={showPwd ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
            >
              {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="mt-1 text-xs text-red-500 dark:text-red-200">{errors.password.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isAdminLoginLoading}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-60"
        >
          {isAdminLoginLoading ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <ShieldCheck className="h-4 w-4" />
          )}
          Đăng nhập
        </button>
      </form>

      <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
        Là khách hàng?{' '}
        <a
          href={`${ENV.WEB_URL.replace(/\/+$/, '')}/auth/login`}
          className="font-medium text-blue-600 hover:underline dark:text-blue-300"
        >
          Đăng nhập thường
        </a>
      </p>
    </div>
  )
}
