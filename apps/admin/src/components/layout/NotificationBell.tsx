import { useEffect, useRef, useState } from 'react'
import { Bell, CheckCheck } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import {
  useStaffNotificationCounts,
  useStaffNotificationMutations,
  useStaffNotifications,
} from '@soldcars/shared/query/staff-notification/useStaffNotificationQueries'
import { useStaffNotificationHub } from '@soldcars/shared/hooks/useStaffNotificationHub'
import {
  STAFF_NOTIFICATION_CATEGORIES,
  type StaffNotificationCategory,
  type StaffNotificationViewModel,
} from '@soldcars/shared/services/api/functions/staffNotification/staffNotification.types'

function timeAgo(iso: string): string {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000))
  if (minutes < 1) return 'vừa xong'
  if (minutes < 60) return `${minutes} phút trước`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours} giờ trước`
  return `${Math.round(hours / 24)} ngày trước`
}

function NotificationRow({ n, onOpen }: { n: StaffNotificationViewModel; onOpen: (n: StaffNotificationViewModel) => void }) {
  const handled = !!n.resolvedAt
  const unread = !n.readAt && !handled
  return (
    <button
      type="button"
      onClick={() => onOpen(n)}
      className={`block w-full border-b border-slate-200 px-4 py-3 text-left text-sm hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800 ${unread ? 'bg-blue-50/60 dark:bg-blue-950/40' : ''}`}
    >
      <div className="flex items-start gap-2">
        {unread && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600" aria-label="Chưa đọc" />}
        <div className="min-w-0 flex-1">
          <p className={`font-medium ${handled ? 'text-slate-500 line-through dark:text-slate-400' : 'text-slate-900 dark:text-slate-100'}`}>{n.title}</p>
          {n.body && <p className="mt-0.5 text-slate-600 dark:text-slate-300">{n.body}</p>}
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {timeAgo(n.createdAt)}
            {handled && ` · Đã xử lý${n.resolvedByName ? ` bởi ${n.resolvedByName}` : ''}`}
          </p>
        </div>
      </div>
    </button>
  )
}

/**
 * Chuông thông báo nhân viên (QĐ-45): số đỏ = chưa đọc và chưa ai xử lý; tab theo nhóm Xưởng / Hoàn cọc / Đơn hàng.
 * Bấm một thông báo → đánh dấu đã đọc và mở trang cần xử lý.
 */
export function NotificationBell({ enabled }: { enabled: boolean }) {
  const [open, setOpen] = useState(false)
  const [category, setCategory] = useState<StaffNotificationCategory | undefined>(undefined)
  const panelRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useStaffNotificationHub(enabled)
  const counts = useStaffNotificationCounts(enabled)
  const list = useStaffNotifications(category, enabled && open)
  const { markRead, markAllRead } = useStaffNotificationMutations()

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  if (!enabled) return null
  const total = counts.data?.total ?? 0

  const openNotification = (n: StaffNotificationViewModel) => {
    if (!n.readAt) markRead.mutate(n.notificationID)
    setOpen(false)
    if (n.link) navigate(n.link)
  }

  const tabClass = (active: boolean) =>
    `rounded-md px-2.5 py-1 text-xs font-medium ${active ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900' : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'}`

  return (
    <div className="relative" ref={panelRef}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        aria-label={total > 0 ? `Thông báo, ${total} việc cần chú ý` : 'Thông báo'}
        title="Thông báo"
      >
        <Bell className="h-4 w-4" />
        {total > 0 && (
          <span className="absolute -right-1.5 -top-1.5 min-w-[1.25rem] rounded-full bg-red-600 px-1 text-center text-[11px] font-bold leading-5 text-white">
            {total > 99 ? '99+' : total}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[22rem] max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-slate-300 bg-white shadow-lg dark:border-slate-600 dark:bg-slate-900">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5 dark:border-slate-700">
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">Thông báo</span>
            <button
              type="button"
              onClick={() => markAllRead.mutate(category)}
              className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline dark:text-blue-300"
            >
              <CheckCheck className="h-3.5 w-3.5" /> Đánh dấu đã đọc
            </button>
          </div>
          <div role="tablist" aria-label="Nhóm thông báo" className="flex gap-1 border-b border-slate-200 px-3 py-2 dark:border-slate-700">
            <button type="button" role="tab" aria-selected={!category} className={tabClass(!category)} onClick={() => setCategory(undefined)}>
              Tất cả{total > 0 ? ` (${total})` : ''}
            </button>
            {STAFF_NOTIFICATION_CATEGORIES.map((c) => {
              const n = counts.data?.byCategory?.[c.value] ?? 0
              return (
                <button key={c.value} type="button" role="tab" aria-selected={category === c.value} className={tabClass(category === c.value)} onClick={() => setCategory(c.value)}>
                  {c.label}{n > 0 ? ` (${n})` : ''}
                </button>
              )
            })}
          </div>
          <div className="max-h-[26rem] overflow-y-auto">
            {list.isLoading ? (
              <p className="px-4 py-6 text-center text-sm text-slate-500">Đang tải…</p>
            ) : (list.data?.data?.length ?? 0) === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-slate-500">Không có thông báo.</p>
            ) : (
              list.data!.data.map((n) => <NotificationRow key={n.notificationID} n={n} onOpen={openNotification} />)
            )}
          </div>
        </div>
      )}
    </div>
  )
}
