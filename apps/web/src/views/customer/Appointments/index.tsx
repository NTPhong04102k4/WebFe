"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Clock,
  Eye,
  Plus,
  Trash2,
  Wrench,
  X,
  XCircle,
} from "lucide-react";

import { formatCurrency } from "@soldcars/shared/common/utils/formatCurrency";
import { addDaysLocal, toLocalDateString } from "@soldcars/shared/common/utils/localDate";
import {
  WorkflowStepper,
  notify,
  EmptyState,
  Select,
  Input,
  ComboTreeBox,
  type ComboTreeItem,
} from "@ntphong04102k4/core-sdk";
import {
  APPOINTMENT_PROGRESS_STEPS,
  appointmentProgressCancelledLabel,
  appointmentProgressStepIndex,
  canCancelAppointment,
} from "@/common/utils/appointmentProgress";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import {
  useAppointments,
  useCustomerVehicles,
  useWorkshopMutations,
} from "@soldcars/shared/query/workshop/useWorkshopQueries";
import { useServiceCatalog } from "@soldcars/shared/query/service-catalog/useServiceCatalogQueries";
import { useLocation } from "@/shared/hooks/location";
import { locationRouteFn } from "@soldcars/shared/services/api/functions/Location/Routes.Fn";
import type { NearbyLocationResponse } from "@soldcars/shared/shared/types/Reponse/Location";
import { Modal } from "@soldcars/shared/components/core/Modal";
import { useCategoryList } from "@soldcars/shared/query/category/useCategoryQueries";
import type { AppointmentServiceItem } from "@soldcars/shared/services/api/functions/workshop/workshop.types";

// ── Booking modal ─────────────────────────────────────────────────────────────

interface SelectedService extends AppointmentServiceItem {
  serviceName: string;
  price: number;
}

function BookingModal({
  onClose,
  preselectedServiceID,
}: {
  onClose: () => void;
  preselectedServiceID: number | null;
}) {
  const { data: vehiclesRes } = useCustomerVehicles({
    page: 1,
    pageSize: 100,
  });
  const vehicles = vehiclesRes?.data ?? [];

  const { data: catalogRes, isLoading: catalogLoading } = useServiceCatalog({
    page: 1,
    pageSize: 100,
    isActive: true,
  });
  const catalog = catalogRes?.data ?? [];

  const { data: categoriesData } = useCategoryList();
  const categories = categoriesData ?? [];

  const { locations, loading: locLoading } = useLocation();

  const { createAppointment } = useWorkshopMutations();

  const [vehicleID, setVehicleID] = useState("");
  const [locationID, setLocationID] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("09:00");
  const [appointmentType, setAppointmentType] = useState("Maintenance");
  const [customerNote, setCustomerNote] = useState("");
  const [selectedServices, setSelectedServices] = useState<SelectedService[]>([]);

  const [nearbyLocations, setNearbyLocations] = useState<NearbyLocationResponse[] | null>(null);
  const [geoLoading, setGeoLoading] = useState(false);
  const [locationMode, setLocationMode] = useState<"all" | "nearby">("all");

  // Confirm-abandon dialog state
  const [showAbandonConfirm, setShowAbandonConfirm] = useState(false);

  // Form is dirty if user has actively filled any field beyond the preselected service
  const isDirty =
    vehicleID !== "" ||
    locationID !== "" ||
    date !== "" ||
    customerNote.trim() !== "" ||
    selectedServices.length > (preselectedServiceID != null ? 1 : 0);

  // All required fields filled
  const canSubmit =
    selectedServices.length > 0 &&
    vehicleID !== "" &&
    locationID !== "" &&
    date !== "";

  // Intercept every close attempt — show confirm if form is dirty
  const handleRequestClose = () => {
    if (showAbandonConfirm) {
      // Escape while confirm is already open → dismiss confirm (keep editing)
      setShowAbandonConfirm(false);
      return;
    }
    if (isDirty) {
      setShowAbandonConfirm(true);
    } else {
      onClose();
    }
  };

  const handleConfirmAbandon = () => {
    setShowAbandonConfirm(false);
    onClose();
  };

  const handleLocationModeChange = useCallback((mode: "all" | "nearby") => {
    setLocationMode(mode);
    if (mode === "all") {
      setNearbyLocations(null);
      setLocationID("");
      return;
    }
    if (!navigator.geolocation) {
      notify.error("Trình duyệt không hỗ trợ định vị.");
      setLocationMode("all");
      return;
    }
    setGeoLoading(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const results = await locationRouteFn.getNearby(
            pos.coords.latitude,
            pos.coords.longitude,
            50,
            "Workshop",
          );
          setNearbyLocations(results);
          setLocationID(results.length > 0 ? String(results[0].locationID) : "");
        } catch {
          notify.error("Không tìm được workshop gần bạn.");
          setLocationMode("all");
          setNearbyLocations(null);
        } finally {
          setGeoLoading(false);
        }
      },
      () => {
        notify.error("Không lấy được vị trí. Vui lòng cho phép truy cập GPS.");
        setGeoLoading(false);
        setLocationMode("all");
      },
    );
  }, []);

  // Pre-select service from URL param — runs once when catalog loads
  useEffect(() => {
    if (!preselectedServiceID || catalog.length === 0) return;
    const svc = catalog.find((s) => s.serviceID === preselectedServiceID);
    if (svc && !selectedServices.some((s) => s.serviceID === svc.serviceID)) {
      setSelectedServices([
        {
          serviceID: svc.serviceID,
          price: svc.price,
          notes: null,
          serviceName: svc.serviceName,
        },
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preselectedServiceID, catalog.length]);

  const totalDuration = useMemo(() => {
    const ids = selectedServices.map((s) => s.serviceID);
    return catalog
      .filter((c) => ids.includes(c.serviceID))
      .reduce((sum, c) => sum + c.estimatedDuration_minutes, 0);
  }, [selectedServices, catalog]);

  const unavailableIDs = useMemo(
    () => new Set(selectedServices.map((s) => s.serviceID)),
    [selectedServices],
  );

  const serviceTree = useMemo((): ComboTreeItem[] => {
    if (!catalog.length) return [];

    const available = catalog.filter((svc) => !unavailableIDs.has(svc.serviceID));

    if (!categories.length) {
      return available.map((svc) => ({
        id: String(svc.serviceID),
        label: `${svc.serviceName} — ${formatCurrency(svc.price)}`,
      }));
    }

    const byCategory = new Map<number, typeof available>();
    available.forEach((svc) => {
      if (!byCategory.has(svc.categoryID)) byCategory.set(svc.categoryID, []);
      byCategory.get(svc.categoryID)!.push(svc);
    });

    function buildTree(parentID: number | null): ComboTreeItem[] {
      const nodes: ComboTreeItem[] = [];
      categories
        .filter((c) => c.parentCategoryID === parentID && c.isActive)
        .sort((a, b) => a.displayOrder - b.displayOrder)
        .forEach((cat) => {
          const children: ComboTreeItem[] = [
            ...buildTree(cat.categoryID),
            ...(byCategory.get(cat.categoryID) ?? []).map((svc) => ({
              id: String(svc.serviceID),
              label: `${svc.serviceName} — ${formatCurrency(svc.price)}`,
            })),
          ];
          if (children.length)
            nodes.push({ id: `cat-${cat.categoryID}`, label: cat.categoryName, children });
        });
      return nodes;
    }

    const tree = buildTree(null);
    if (!tree.length) {
      return available.map((svc) => ({
        id: String(svc.serviceID),
        label: `${svc.serviceName} — ${formatCurrency(svc.price)}`,
      }));
    }
    return tree;
  }, [catalog, categories, unavailableIDs]);

  const handleAddService = (id: string) => {
    const svc = catalog.find((c) => String(c.serviceID) === id);
    if (!svc) return;
    if (unavailableIDs.has(svc.serviceID)) {
      notify.error("Dịch vụ này đã được chọn.");
      return;
    }
    setSelectedServices((prev) => [
      ...prev,
      { serviceID: svc.serviceID, price: svc.price, notes: null, serviceName: svc.serviceName },
    ]);
  };

  const removeService = (serviceID: number) => {
    setSelectedServices((prev) => prev.filter((s) => s.serviceID !== serviceID));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;

    try {
      await createAppointment.mutateAsync({
        customerVehicleID: Number(vehicleID),
        locationID: Number(locationID),
        scheduledDateTime: new Date(`${date}T${time}`).toISOString(),
        estimatedDuration_minutes: totalDuration || 60,
        appointmentType,
        customerNote: customerNote.trim() || null,
        services: selectedServices.map((s) => ({ serviceID: s.serviceID, notes: s.notes })),
      });
      notify.success("Đã gửi yêu cầu đặt lịch!");
      onClose();
    } catch {
      /* interceptor đã toast */
    }
  };

  return (
    <>
      <Modal
        open
        title="Tạo lịch hẹn mới"
        onClose={handleRequestClose}
        size="md"
        footer={
          <div className="flex items-center justify-between gap-2">
            {/* Hint khi chưa đủ điều kiện */}
            {!canSubmit && (
              <p className="text-xs text-amber-600">
                Vui lòng chọn dịch vụ, xe, chi nhánh và ngày hẹn.
              </p>
            )}
            <div className="ml-auto flex gap-2">
              <button
                type="button"
                onClick={handleRequestClose}
                className="rounded-lg border px-4 py-2 text-sm text-slate-600 hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="submit"
                form="booking-form"
                disabled={!canSubmit || createAppointment.isPending}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {createAppointment.isPending ? "Đang gửi..." : "Đặt lịch"}
              </button>
            </div>
          </div>
        }
      >
        <form id="booking-form" onSubmit={handleSubmit} className="space-y-4">
          {/* Dịch vụ đã chọn */}
          <div>
            <span className="text-sm font-medium text-slate-700">
              Dịch vụ đã chọn <span className="text-red-500">*</span>
            </span>
            {selectedServices.length === 0 ? (
              <p className="mt-1 rounded-lg border border-dashed border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-600">
                Chưa chọn dịch vụ nào.
              </p>
            ) : (
              <div className="mt-2 space-y-2 rounded-lg bg-slate-50 p-3">
                {selectedServices.map((s) => (
                  <div key={s.serviceID} className="flex items-center justify-between gap-2 text-sm">
                    <div>
                      <span className="font-medium text-slate-800">{s.serviceName}</span>
                      <span className="ml-2 text-slate-500">{formatCurrency(s.price)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeService(s.serviceID)}
                      className="text-xs text-red-400 hover:text-red-600"
                    >
                      Xóa
                    </button>
                  </div>
                ))}
                {totalDuration > 0 && (
                  <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-400">
                    <Clock className="h-3.5 w-3.5 shrink-0" />
                    <span>Thời lượng dự kiến: {totalDuration} phút</span>
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Thêm dịch vụ */}
          <ComboTreeBox
            label="Thêm dịch vụ"
            placeholder="Tìm và chọn dịch vụ..."
            items={serviceTree}
            loading={catalogLoading}
            onChange={handleAddService}
          />

          {/* Xe */}
          {vehicles.length === 0 ? (
            <div className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
              <span className="block text-sm font-medium text-slate-800 mb-1">
                Xe của bạn <span className="text-red-500">*</span>
              </span>
              Bạn chưa có xe nào.{" "}
              <Link href="/account/garage" className="font-medium underline">
                Thêm xe tại Xe của tôi
              </Link>
            </div>
          ) : (
            <Select
              label="Xe của bạn"
              required
              placeholder="— Chọn xe —"
              value={vehicleID}
              onChange={(e) => setVehicleID(e.target.value)}
              options={vehicles.map((v) => ({
                value: v.customerVehicleID,
                label: `${v.brandName} ${v.modelName} ${v.modelYear}${v.licensePlate ? ` — ${v.licensePlate}` : ""}`,
              }))}
            />
          )}

          {/* Ngày giờ */}
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Ngày hẹn"
              required
              type="date"
              value={date}
              min={toLocalDateString(addDaysLocal(new Date(), 1))}
              onChange={(e) => setDate(e.target.value)}
            />
            <Input
              label="Giờ hẹn"
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>

          {/* Loại hẹn + Chi nhánh */}
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Loại hẹn"
              value={appointmentType}
              onChange={(e) => setAppointmentType(e.target.value)}
              options={[
                { value: "Maintenance", label: "Bảo dưỡng" },
                { value: "Repair", label: "Sửa chữa" },
                { value: "Inspection", label: "Kiểm tra" },
              ]}
            />
            <div>
              <div className="mb-1 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">
                  Chi nhánh <span className="text-red-500">*</span>
                </span>
                <select
                  value={locationMode}
                  disabled={geoLoading}
                  onChange={(e) => handleLocationModeChange(e.target.value as "all" | "nearby")}
                  className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-xs text-slate-600 focus:border-blue-400 focus:outline-none disabled:opacity-50"
                >
                  <option value="all">Tất cả</option>
                  <option value="nearby">Gần tôi</option>
                </select>
              </div>
              <select
                required
                value={locationID}
                onChange={(e) => setLocationID(e.target.value)}
                disabled={locLoading || geoLoading}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-blue-400 focus:outline-none disabled:bg-slate-50 disabled:text-slate-400"
              >
                <option value="">
                  {geoLoading ? "Đang tìm vị trí..." : locLoading ? "Đang tải..." : "— Chọn chi nhánh —"}
                </option>
                {(nearbyLocations ?? locations).map((loc) => {
                  const dist = "distanceKm" in loc ? (loc as NearbyLocationResponse).distanceKm : null;
                  return (
                    <option key={loc.locationID} value={String(loc.locationID)}>
                      {loc.locationName}
                      {dist != null ? ` — ${dist.toFixed(1)} km` : ` — ${loc.address}, ${loc.city}`}
                    </option>
                  );
                })}
              </select>
              {locationMode === "nearby" && nearbyLocations?.length === 0 && (
                <p className="mt-1 text-xs text-amber-600">Không có workshop nào trong vòng 50 km.</p>
              )}
            </div>
          </div>

          {/* Ghi chú */}
          <div className="space-y-1">
            <label className="block text-sm font-medium text-slate-800">Mô tả vấn đề / ghi chú</label>
            <textarea
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              rows={3}
              placeholder="VD: Xe hay rung ở tốc độ cao..."
              className="w-full resize-none rounded-lg border-2 border-slate-400 bg-white px-3 py-2 text-sm outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-600/25"
            />
          </div>
        </form>
      </Modal>

      {/* Abandon-confirm overlay — ghi đè lên booking modal */}
      {showAbandonConfirm && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAbandonConfirm(false);
          }}
        >
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl">
            <h3 className="text-base font-semibold text-slate-900">Rời bỏ lịch hẹn?</h3>
            <p className="mt-2 text-sm text-slate-500">
              Bạn đã điền thông tin vào form. Nếu rời bỏ, dữ liệu chưa lưu sẽ bị mất.
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAbandonConfirm(false)}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Tiếp tục điền
              </button>
              <button
                type="button"
                onClick={handleConfirmAbandon}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
              >
                Rời bỏ
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// ── Status badge ──────────────────────────────────────────────────────────────

const STATUS_LABEL: Record<string, string> = {
  Pending: "Chờ xác nhận",
  Scheduled: "Đã vào lịch",
  Confirmed: "Đã xác nhận",
  "In-Progress": "Đang thực hiện",
  Completed: "Hoàn thành",
  Cancelled: "Đã huỷ",
  NoShow: "Không đến",
};

const STATUS_CLASS: Record<string, string> = {
  Pending: "bg-amber-50 text-amber-700",
  Scheduled: "bg-blue-50 text-blue-700",
  Confirmed: "bg-green-50 text-green-700",
  "In-Progress": "bg-indigo-50 text-indigo-700",
  Completed: "bg-emerald-50 text-emerald-700",
  Cancelled: "bg-red-50 text-red-600",
  NoShow: "bg-slate-100 text-slate-500",
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_CLASS[status] ?? "bg-slate-100 text-slate-600"}`}
    >
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function CustomerAppointmentsPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const preselectedServiceID = searchParams?.get("serviceID")
    ? Number(searchParams.get("serviceID"))
    : null;

  const [bookingOpen, setBookingOpen] = useState(!!preselectedServiceID);
  const [cancelTargetId, setCancelTargetId] = useState<number | null>(null);

  const user = useAuthStore((s) => s.user);
  const accessToken = useAuthStore((s) => s.accessToken);
  const canLoad = Boolean(accessToken) && user?.role === "Customer";

  const appointments = useAppointments({ page: 1, pageSize: 20 });
  const { cancelAppointment } = useWorkshopMutations();

  const rows = appointments.data?.data ?? [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Lịch hẹn của tôi
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Xem và quản lý lịch bảo dưỡng / sửa chữa.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/services"
            className="inline-flex items-center gap-1.5 rounded-lg border border-blue-200 px-3 py-2 text-sm font-medium text-blue-700 hover:bg-blue-50"
          >
            <Wrench className="h-4 w-4" />
            Xem dịch vụ
          </Link>
          {canLoad && (
            <button
              type="button"
              onClick={() => setBookingOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Tạo lịch hẹn
            </button>
          )}
        </div>
      </div>

      {!canLoad ? (
        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
          Vui lòng đăng nhập bằng tài khoản Customer để xem lịch hẹn.
        </div>
      ) : (
        <div className="mt-6 rounded-xl border border-slate-200 bg-white">
          <div className="border-b p-5">
            <h2 className="font-semibold text-slate-900">Lịch hẹn hiện có</h2>
          </div>

          <div className="divide-y divide-slate-100">
            {appointments.isLoading && (
              <p className="p-6 text-center text-sm text-slate-500">
                Đang tải...
              </p>
            )}

            {!appointments.isLoading && rows.length === 0 && (
              <EmptyState
                title="Chưa có lịch hẹn"
                description="Chọn dịch vụ và đặt lịch để được phục vụ."
              />
            )}

            {rows.map((appt) => (
              <div key={appt.appointmentID} className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-900">
                        {appt.appointmentNumber}
                      </span>
                      <StatusBadge status={appt.status} />
                    </div>
                    <div className="mt-1 text-sm text-slate-500">
                      {appt.vehicleInfo}
                      {appt.locationName ? ` · ${appt.locationName}` : ""}
                    </div>
                    <div className="mt-0.5 text-sm text-slate-500">
                      {new Date(appt.scheduledDateTime).toLocaleString("vi-VN")}
                    </div>
                    <div className="mt-3 min-w-[420px]">
                      <WorkflowStepper
                        steps={APPOINTMENT_PROGRESS_STEPS}
                        currentIndex={appointmentProgressStepIndex(appt) ?? 0}
                        cancelledLabel={appointmentProgressCancelledLabel(appt)}
                      />
                    </div>
                    {Array.isArray((appt as any).services) &&
                      (appt as any).services.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-1">
                          {(appt as any).services.map((s: any) => (
                            <span
                              key={s.appointmentServiceID ?? s.serviceID}
                              className="rounded-full bg-blue-50 px-2 py-0.5 text-xs text-blue-700"
                            >
                              {s.serviceName ?? `#${s.serviceID}`}
                            </span>
                          ))}
                        </div>
                      )}
                  </div>

                  <div className="flex flex-col gap-2">
                    {appt.workOrderID && (
                      <button
                        type="button"
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-blue-200 px-3 py-1.5 text-sm text-blue-600 hover:bg-blue-50"
                        onClick={() => router.push(`/account/work-orders?workOrderId=${appt.workOrderID}`)}
                      >
                        <Eye className="h-4 w-4" />
                        Xem tiến trình
                      </button>
                    )}
                    {appt.status === "Confirmed" && (
                      <Link href="/chat" className="text-xs text-slate-500 hover:text-blue-600 hover:underline">
                        Cần huỷ? Nhắn nhân viên
                      </Link>
                    )}
                    {canCancelAppointment(appt.status) && (
                      <button
                        type="button"
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-red-200 px-3 py-1.5 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
                        disabled={cancelAppointment.isPending}
                        onClick={() => setCancelTargetId(appt.appointmentID)}
                      >
                        <XCircle className="h-4 w-4" />
                        Hủy lịch
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {bookingOpen && (
        <BookingModal
          onClose={() => setBookingOpen(false)}
          preselectedServiceID={preselectedServiceID}
        />
      )}

      <Modal
        open={cancelTargetId !== null}
        onClose={() => setCancelTargetId(null)}
        title="Xác nhận hủy lịch hẹn"
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCancelTargetId(null)}
              disabled={cancelAppointment.isPending}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
            >
              <X className="h-4 w-4" />
              Giữ lịch
            </button>
            <button
              type="button"
              disabled={cancelAppointment.isPending}
              onClick={() => {
                if (cancelTargetId == null) return;
                cancelAppointment.mutate(
                  {
                    id: cancelTargetId,
                    body: {
                      status: "Cancelled",
                      cancelReason: "Khách hàng hủy",
                    },
                  },
                  {
                    onSuccess: () => {
                      notify.success("Đã hủy lịch hẹn.");
                      setCancelTargetId(null);
                    },
                  }
                );
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              {cancelAppointment.isPending ? "Đang hủy..." : "Xác nhận hủy"}
            </button>
          </div>
        }
      >
        <p className="text-sm text-slate-600">
          Bạn có chắc muốn hủy lịch hẹn này không?
        </p>
      </Modal>
    </div>
  );
}
