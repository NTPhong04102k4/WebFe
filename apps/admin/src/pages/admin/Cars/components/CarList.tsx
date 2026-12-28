import { ArrowRightLeft, Pencil, Trash2 } from 'lucide-react'
import { formatCurrency } from '@soldcars/shared/common/utils/formatCurrency'
import type { CarResponseItem } from '@soldcars/shared/shared/types/Reponse/Car'
import { EmptyState } from '@ntphong04102k4/core-sdk'
import { getImageSrc } from '../carsHelpers'

type Props = {
  data: CarResponseItem[]
  onEdit: (car: CarResponseItem) => void
  onDelete: (car: CarResponseItem) => void
  /** QĐ-37: chỉ truyền khi người dùng được điều chuyển xe */
  onTransfer?: (car: CarResponseItem) => void
}

export function CarList({ data, onEdit, onDelete, onTransfer }: Props) {
  if (data.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
        <EmptyState title="Chưa có xe nào" description="Thêm xe mới để bắt đầu." />
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
      <div className="grid grid-cols-1 gap-0 md:grid-cols-6 md:border-b md:border-slate-200 md:bg-slate-50 dark:md:border-slate-700 dark:md:bg-slate-800">
        <div className="px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 md:col-span-2">Xe</div>
        <div className="px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200">Năm</div>
        <div className="px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200">Giá</div>
        <div className="px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200">Trạng thái</div>
        <div className="px-4 py-3 text-sm font-semibold text-slate-700 dark:text-slate-200 md:text-right">Hành động</div>
      </div>

      <div>
        {data.map((car) => {
          const img = getImageSrc(car)
          return (
            <div
              key={car.carID}
              className="grid grid-cols-1 items-center gap-3 border-t border-slate-200 px-4 py-4 dark:border-slate-700 md:grid-cols-6 md:gap-2"
            >
              <div className="flex items-center gap-3 md:col-span-2">
                <div className="h-14 w-20 flex-shrink-0 overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
                  {img && <img className="h-full w-full object-cover" src={img} alt={car.carName} />}
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">{car.carName}</div>
                  <div className="truncate text-xs text-slate-600 dark:text-slate-400">
                    Code: {car.carCode} • VIN: {car.vin}
                  </div>
                </div>
              </div>
              <div className="text-sm text-slate-700 dark:text-slate-200">{car.modelYear}</div>
              <div className="text-sm font-semibold text-blue-700 dark:text-blue-300">
                {formatCurrency(car.salePrice ?? car.price)}
              </div>
              <div className="text-sm text-slate-700 dark:text-slate-200">
                {(car as any).isActive === false ? 'Tạm dừng' : car.condition}
              </div>
              <div className="flex flex-wrap gap-2 md:justify-end">
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                  onClick={() => onEdit(car)}
                >
                  <Pencil className="h-3.5 w-3.5" />
                  <span>Sửa</span>
                </button>
                {onTransfer && (
                  <button
                    type="button"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                    onClick={() => onTransfer(car)}
                  >
                    <ArrowRightLeft className="h-3.5 w-3.5" />
                    <span>Điều chuyển</span>
                  </button>
                )}
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-500 transition-colors hover:bg-red-50 dark:border-red-400/60 dark:bg-transparent dark:text-red-200 dark:hover:bg-red-900/60"
                  onClick={() => onDelete(car)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Xoá</span>
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
