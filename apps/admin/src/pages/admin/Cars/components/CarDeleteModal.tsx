import { Trash2, X } from 'lucide-react'
import { Modal } from '@ntphong04102k4/core-sdk'
import type { CarResponseItem } from '@soldcars/shared/shared/types/Reponse/Car'

type Props = {
  car: CarResponseItem | null
  isDeleting: boolean
  onConfirm: () => void
  onClose: () => void
}

export function CarDeleteModal({ car, isDeleting, onConfirm, onClose }: Props) {
  return (
    <Modal
      open={car !== null}
      title="Xác nhận xoá xe"
      size="sm"
      onClose={onClose}
      footer={
        <div className="flex items-center justify-end gap-2">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            disabled={isDeleting}
            onClick={onClose}
          >
            <X className="h-4 w-4" />
            <span>Huỷ</span>
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-red-600 disabled:opacity-60 dark:hover:bg-red-400"
            disabled={isDeleting}
            onClick={onConfirm}
          >
            <Trash2 className="h-4 w-4" />
            <span>{isDeleting ? 'Đang xoá...' : 'Xoá xe'}</span>
          </button>
        </div>
      }
    >
      <p className="text-sm text-slate-600 dark:text-slate-300">
        Bạn có chắc muốn xoá{' '}
        <span className="font-semibold text-slate-900 dark:text-slate-100">{car?.carName}</span>?
        Hành động này không thể hoàn tác.
      </p>
    </Modal>
  )
}
