import { useState } from "react";
import { EmptyState, Loading, Modal } from "@ntphong04102k4/core-sdk";
import { useAuthStore } from "@soldcars/shared/stores/authStore";

import { AccessoryFormModal } from "./Component/AccessoryFormModal";
import { InactiveAccessoryPanel } from "./Component/InactiveAccessoryPanel";
import { AccessoryPagination } from "./Component/AccessoryPagination";
import { AccessoryTable } from "./Component/AccessoryTable";
import { AccessoryToolbar } from "./Component/AccessoryToolbar";
import { useAccessoryManagement } from "./customHookModule/useAccessoryManagement";

const getBrandValue = (brand: { name: string }, index: number) =>
  String((brand as { brandAccessoryID?: number; id?: number }).brandAccessoryID ?? (brand as { id?: number }).id ?? index + 1);

type AccessoryTab = "active" | "inactive";

const tabClass = (selected: boolean) =>
  `rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
    selected
      ? "bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900"
      : "text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
  }`;

export default function AdminAccessoriesPage() {
  const accessoryManager = useAccessoryManagement();
  // Danh sách đã ngừng bán + khôi phục chỉ dành cho Admin/SuperAdmin (backend cũng chặn Staff).
  const canRestore = useAuthStore((s) => s.isAdmin());
  // QĐ-02 Q3: phụ kiện là kho chung; chỉ Admin, SuperAdmin, SalesManager trụ sở được tạo/sửa.
  // FE chỉ biết vai trò, không biết chi nhánh: SalesManager chi nhánh vẫn thấy nút và server trả 403 kèm lý do.
  const canEdit = useAuthStore((s) => ["Admin", "SuperAdmin", "SalesManager"].includes(s.user?.role ?? ""));
  const [tab, setTab] = useState<AccessoryTab>("active");

  const brandOptions = accessoryManager.brands.map((brand, index) => ({
    label: brand.name,
    value: getBrandValue(brand, index),
  }));

  const tabs = canRestore ? (
    <div role="tablist" aria-label="Trạng thái phụ kiện" className="inline-flex gap-1 rounded-xl border border-slate-300 bg-white p-1 dark:border-slate-600 dark:bg-slate-900">
      <button type="button" role="tab" aria-selected={tab === "active"} className={tabClass(tab === "active")} onClick={() => setTab("active")}>
        Đang bán
      </button>
      <button type="button" role="tab" aria-selected={tab === "inactive"} className={tabClass(tab === "inactive")} onClick={() => setTab("inactive")}>
        Đã ngừng bán
      </button>
    </div>
  ) : null;

  if (canRestore && tab === "inactive") {
    return (
      <div className="space-y-6">
        {tabs}
        <InactiveAccessoryPanel />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {tabs}
      <AccessoryToolbar
        brandOptions={brandOptions}
        categoryOptions={accessoryManager.categoryOptions}
        isCategoryLoading={accessoryManager.isCategoryLoading}
        isSyncing={accessoryManager.isSyncing}
        selectedBrand={accessoryManager.selectedBrand}
        selectedCategories={accessoryManager.selectedCategories}
        sortOption={accessoryManager.sortOption}
        onCreate={canEdit ? accessoryManager.openCreate : undefined}
        onSelectedBrandChange={accessoryManager.setSelectedBrand}
        onSelectedCategoriesChange={accessoryManager.setSelectedCategories}
        onSortOptionChange={accessoryManager.setSortOption}
      />

      {accessoryManager.isLoading ? (
        <Loading label="Đang tải phụ kiện..." />
      ) : accessoryManager.error ? (
        <div className="rounded-xl border-2 border-red-500 bg-red-50 p-4 text-sm font-medium text-slate-800 dark:border-red-400 dark:bg-red-900 dark:text-slate-100">
          Lỗi: {accessoryManager.error.message}
        </div>
      ) : accessoryManager.accessories.length === 0 ? (
        <div className="rounded-xl border border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900">
          <EmptyState title="Không có phụ kiện" description="Chưa có phụ kiện phù hợp với bộ lọc." />
        </div>
      ) : (
        <AccessoryTable
          accessories={accessoryManager.accessories}
          onEdit={canEdit ? accessoryManager.openEdit : undefined}
          onDelete={canRestore ? accessoryManager.handleDelete : undefined}
        />
      )}

      <AccessoryPagination
        page={accessoryManager.page}
        totalPages={accessoryManager.totalPages}
        onPageChange={accessoryManager.setPage}
      />

      <AccessoryFormModal
        bodyTypeOptions={accessoryManager.bodyTypeOptions}
        carBrandOptions={accessoryManager.carBrandOptions}
        categories={accessoryManager.categories}
        brands={accessoryManager.brands}
        editingAccessory={accessoryManager.editingAccessory}
        form={accessoryManager.form}
        isBodyTypeLoading={accessoryManager.isBodyTypeLoading}
        isCarBrandLoading={accessoryManager.isCarBrandLoading}
        isSaving={accessoryManager.isSaving}
        modalOpen={accessoryManager.modalOpen}
        closeModal={accessoryManager.closeModal}
        submitForm={accessoryManager.submitForm}
      />

      <Modal
        open={!!accessoryManager.deleteConfirmItem}
        title="Xác nhận xóa phụ kiện"
        onClose={() => accessoryManager.setDeleteConfirmItem(null)}
        size="sm"
        footer={
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              onClick={() => accessoryManager.setDeleteConfirmItem(null)}
              disabled={accessoryManager.isDeleting}
            >
              Huỷ
            </button>
            <button
              type="button"
              className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60"
              disabled={accessoryManager.isDeleting}
              onClick={accessoryManager.confirmDelete}
            >
              {accessoryManager.isDeleting ? 'Đang xóa...' : 'Xóa phụ kiện'}
            </button>
          </div>
        }
      >
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Bạn có chắc muốn xóa{' '}
          <span className="font-semibold text-slate-900 dark:text-slate-100">
            {accessoryManager.deleteConfirmItem?.accessoryName}
          </span>?
          {' '}Phụ kiện sẽ ngừng bán và chuyển sang tab &quot;Đã ngừng bán&quot;, Admin có thể khôi phục lại.
        </p>
      </Modal>
    </div>
  );
}
