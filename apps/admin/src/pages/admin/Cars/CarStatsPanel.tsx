import type { ReactNode } from 'react'
import { Award, Car, Sparkles, Wrench } from 'lucide-react'
import { useCarStats } from '@soldcars/shared/query/car/useCarQueries'

const STATUS_META: Record<string, { label: string; bg: string; text: string; border: string }> = {
  AVAILABLE: {
    label: 'Còn hàng',
    bg: 'bg-green-50 dark:bg-emerald-900/30',
    text: 'text-green-700 dark:text-emerald-300',
    border: 'border-green-200 dark:border-emerald-700/60',
  },
  RESERVED: {
    label: 'Đang đặt cọc',
    bg: 'bg-yellow-50 dark:bg-amber-900/30',
    text: 'text-yellow-700 dark:text-amber-300',
    border: 'border-yellow-200 dark:border-amber-700/60',
  },
  SOLD: {
    label: 'Đã bán',
    bg: 'bg-blue-50 dark:bg-blue-900/35',
    text: 'text-blue-700 dark:text-blue-300',
    border: 'border-blue-200 dark:border-blue-700/60',
  },
}

const CONDITION_META: Record<string, { icon: ReactNode; bg: string; text: string; border: string }> = {
  new: {
    icon: <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-300" />,
    bg: 'bg-emerald-50 dark:bg-emerald-900/30',
    text: 'text-emerald-700 dark:text-emerald-300',
    border: 'border-emerald-200 dark:border-emerald-700/60',
  },
  used: {
    icon: <Wrench className="h-4 w-4 text-slate-600 dark:text-slate-300" />,
    bg: 'bg-slate-50 dark:bg-slate-800',
    text: 'text-slate-700 dark:text-slate-200',
    border: 'border-slate-200 dark:border-slate-700',
  },
  certified: {
    icon: <Award className="h-4 w-4 text-purple-600 dark:text-purple-300" />,
    bg: 'bg-purple-50 dark:bg-purple-900/30',
    text: 'text-purple-700 dark:text-purple-300',
    border: 'border-purple-200 dark:border-purple-700/60',
  },
}

function fmtPrice(value: number) {
  if (value >= 1_000_000_000) return `${(value / 1_000_000_000).toFixed(1)} tỷ`
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(0)} tr`
  return value.toLocaleString('vi-VN')
}

export function CarStatsPanel() {
  const { data: stats, isLoading } = useCarStats()

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-3 animate-pulse md:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-24 rounded-xl bg-slate-100 dark:bg-slate-800" />
        ))}
      </div>
    )
  }

  if (!stats) return null

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:col-span-1">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">Tổng xe</p>
          <p className="mt-1 text-3xl font-bold text-slate-800 dark:text-slate-100">{stats.totalCars}</p>
        </div>

        {stats.byStatus.map((s) => {
          const meta = STATUS_META[s.statusCode] ?? {
            label: s.statusName,
            bg: 'bg-gray-50 dark:bg-slate-800',
            text: 'text-gray-700 dark:text-slate-200',
            border: 'border-gray-200 dark:border-slate-700',
          }
          return (
            <div key={s.statusCode} className={`rounded-xl border ${meta.border} ${meta.bg} p-4 shadow-sm`}>
              <p className={`text-xs font-medium uppercase tracking-wide ${meta.text}`}>{meta.label}</p>
              <p className={`mt-1 text-2xl font-bold ${meta.text}`}>{s.count}</p>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {s.statusCode === 'SOLD'
                  ? `Doanh thu: ${fmtPrice(s.totalSalePrice)}`
                  : `Giá trị: ${fmtPrice(s.totalListPrice)}`}
              </p>
            </div>
          )
        })}
      </div>

      {stats.byCondition.length > 0 && (
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Phân loại theo tình trạng
          </p>
          <div className="flex flex-wrap gap-2">
            {stats.byCondition.map((c) => {
              const meta = CONDITION_META[c.condition.toLowerCase()] ?? {
                icon: <Car className="h-4 w-4 text-slate-600 dark:text-slate-300" />,
                bg: 'bg-gray-50 dark:bg-slate-800',
                text: 'text-gray-700 dark:text-slate-200',
                border: 'border-gray-200 dark:border-slate-700',
              }
              return (
                <div
                  key={c.condition}
                  className={`flex items-center gap-2 rounded-lg border ${meta.border} ${meta.bg} px-3 py-2`}
                >
                  {meta.icon}
                  <div>
                    <span className={`text-xs font-semibold ${meta.text}`}>{c.label}</span>
                    <span className="ml-1.5 text-xs text-slate-500 dark:text-slate-400">
                      {c.count} xe · {fmtPrice(c.totalListPrice)}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
