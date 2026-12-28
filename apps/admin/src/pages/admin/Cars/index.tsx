import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import { LoadingSpinner } from "@ntphong04102k4/core-sdk";
import { CarStatsPanel } from "./CarStatsPanel";
import { useCarsHandler } from "./useCarsHandler";
import { CarFilters } from "./components/CarFilters";
import { CarList } from "./components/CarList";
import { CarFormModal } from "./components/CarFormModal";
import { CarTransferModal } from "./components/CarTransferModal";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import { canTransferCar } from "@soldcars/shared/services/api/functions/Cars/carTransfer.api";
import type { CarResponseItem } from "@soldcars/shared/shared/types/Reponse/Car";
import { CarDeleteModal } from "./components/CarDeleteModal";

export default function AdminCarsPage() {
  const h = useCarsHandler();
  const role = useAuthStore((s) => s.user?.role);
  const mayTransfer = canTransferCar(role);
  const [transferCar, setTransferCar] = useState<CarResponseItem | null>(null);

  return (
    <div className="space-y-6">
      <CarStatsPanel />

      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-900">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
              Quản lý xe
            </h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Danh sách, bộ lọc, tạo mới và cập nhật xe
            </p>
          </div>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-700 dark:hover:bg-blue-500"
            onClick={h.openCreateModal}
          >
            <Plus className="h-4 w-4" />
            <span>Tạo xe</span>
          </button>
        </div>

        <CarFilters
          search={h.search}
          onSearchChange={h.handleSearchChange}
          brandCode={h.brandCode}
          onBrandChange={h.handleBrandChange}
          brandOptions={h.brandOptions}
          brandsLoading={h.brandsLoading}
          bodyCode={h.bodyCode}
          onBodyChange={h.handleBodyChange}
          bodyOptions={h.bodyOptions}
          bodiesLoading={h.bodiesLoading}
          priceFrom={h.priceFrom}
          onPriceFromChange={h.handlePriceFromChange}
          priceTo={h.priceTo}
          onPriceToChange={h.handlePriceToChange}
          statusCodes={h.statusCodes}
          onStatusToggle={h.handleStatusToggle}
          conditions={h.conditions}
          onConditionToggle={h.handleConditionToggle}
          onReset={h.handleResetFilters}
        />
      </div>

      {h.isLoading ? (
        <div className="flex justify-center py-16">
          <LoadingSpinner size="lg" />
        </div>
      ) : h.error ? (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-700 dark:bg-red-900/40 dark:text-red-200">
          Lỗi: {h.error.message}
        </div>
      ) : (
        <>
          <CarList
            data={h.data}
            onEdit={h.openEditModal}
            onDelete={h.openDeleteConfirm}
            onTransfer={mayTransfer ? setTransferCar : undefined}
          />

          <div className="mt-8 flex items-center justify-between">
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              disabled={h.page <= 1}
              onClick={h.handlePagePrev}
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Trước</span>
            </button>
            <div className="text-sm text-slate-600 dark:text-slate-400">
              Trang{" "}
              <strong className="font-semibold text-slate-900 dark:text-slate-100">
                {h.page}
              </strong>{" "}
              / {h.totalPages}
            </div>
            <button
              type="button"
              className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              disabled={h.page >= h.totalPages}
              onClick={h.handlePageNext}
            >
              <span>Sau</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </>
      )}

      {h.modalOpen && (
        <CarFormModal
          carId={h.editingCarId}
          brandIdOptions={h.brandIdOptions}
          bodyTypeIdOptions={h.bodyTypeIdOptions}
          carStatusOptions={h.carStatusOptions}
          locationOptions={h.locationOptions}
          brandsLoading={h.brandsLoading}
          bodiesLoading={h.bodiesLoading}
          isSaving={h.isSaving}
          onClose={h.closeModal}
          onSave={h.handleSave}
        />
      )}

      {transferCar && (
        <CarTransferModal
          car={transferCar}
          holdingLocationOptions={h.holdingLocationOptions}
          onClose={() => setTransferCar(null)}
        />
      )}

      <CarDeleteModal
        car={h.deleteConfirmCar}
        isDeleting={h.isDeleting}
        onConfirm={h.handleDelete}
        onClose={h.closeDeleteConfirm}
      />
    </div>
  );
}
