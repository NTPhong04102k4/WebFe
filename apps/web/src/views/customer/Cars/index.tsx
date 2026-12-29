"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import {
  usePathname,
  useSearchParams,
  type ReadonlyURLSearchParams,
} from "next/navigation";

import { carRouteFn } from "@soldcars/shared/services/api/functions/Cars/Routes.Fn";
import { useAuthRevalidateSeededQueries } from "@/hooks/useAuthRevalidateSeededQueries";
import { useCart } from "@/hooks/useCart";
import { useHydrated } from "@/hooks/useHydrated";
import { useAuthStore } from "@soldcars/shared/stores/authStore";
import type { CarResponse, CarResponseItem } from "@soldcars/shared/shared/types/Reponse/Car";
import { useBrandCarList } from "@soldcars/shared/query/brand-car/useBrandCarQueries";
import { useBodyTypeList } from "@soldcars/shared/query/body-type/useBodyTypeQueries";
import { useCarStatusList } from "@soldcars/shared/query/car/useCarQueries";
import { useMySubscription } from "@soldcars/shared/query/premium/usePremiumQueries";
import { Loading } from "@ntphong04102k4/core-sdk";
import PremiumGateModal from "@/views/customer/Premium/components/PremiumGateModal";
import { toFriendlyErrorMessage } from "@/lib/errorMessage";
import {
  clampPage,
  computeTotalPages,
  parsePriceInput,
  resolveEffectivePageSize,
  validatePriceRange,
} from "./carPaging";
import { getImageSrc } from "./carHelpers";
import { CompareModal } from "./components/CompareModal";
import { CarFilters } from "./components/CarFilters";
import { CarCard } from "./components/CarCard";
import { CompareBar } from "./components/CompareBar";

export interface CarsInitialFilters {
  page?: number;
  search?: string;
  brandCode?: string;
  bodyCode?: string;
  condition?: string;
  statusCodes?: string[];
  priceFrom?: string;
  priceTo?: string;
}

interface CarsFilterState {
  page: number;
  search: string;
  brandCode: string;
  bodyCode: string;
  condition: string;
  statusCodes: string[];
  priceFrom: string;
  priceTo: string;
}

const DEFAULT_STATUS_CODES = ["AVAILABLE"];

function areStringArraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((item, idx) => item === b[idx]);
}

function parseFiltersFromSearchParams(
  params: ReadonlyURLSearchParams | URLSearchParams | null
): CarsFilterState {
  const search = params?.get("search") || params?.get("carName") || "";
  const brandCode = params?.get("brandCode") || "";
  const bodyCode = params?.get("bodyCode") || "";
  const condition = params?.get("condition") || "";
  const statusRaw = params?.get("statusCodes") || "";
  const statusCodes = statusRaw
    ? statusRaw.split(",").filter(Boolean)
    : DEFAULT_STATUS_CODES;
  const priceFrom = params?.get("priceFrom") || "";
  const priceTo = params?.get("priceTo") || "";
  const pageParsed = Number(params?.get("page"));
  const page =
    Number.isFinite(pageParsed) && pageParsed > 0 ? Math.floor(pageParsed) : 1;

  return {
    page,
    search,
    brandCode,
    bodyCode,
    condition,
    statusCodes,
    priceFrom,
    priceTo,
  };
}

function buildCarsQueryString(filters: CarsFilterState): string {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.brandCode) params.set("brandCode", filters.brandCode);
  if (filters.bodyCode) params.set("bodyCode", filters.bodyCode);
  if (filters.condition) params.set("condition", filters.condition);
  if (
    filters.statusCodes.length > 0 &&
    !(
      filters.statusCodes.length === 1 &&
      filters.statusCodes[0] === "AVAILABLE"
    )
  ) {
    params.set("statusCodes", filters.statusCodes.join(","));
  }
  if (filters.priceFrom) params.set("priceFrom", filters.priceFrom);
  if (filters.priceTo) params.set("priceTo", filters.priceTo);
  if (filters.page > 1) params.set("page", String(filters.page));
  return params.toString();
}

export default function CustomerCarsPage({
  initialFilters,
  serverSeededAt,
}: {
  initialFilters?: CarsInitialFilters;
  serverSeededAt?: number;
}) {
  const hydrated = useHydrated();
  const { addCar, isInCart } = useCart();
  const user = useAuthStore((s) => s.user);
  const effectiveUser = hydrated ? user : null;
  const subQuery = useMySubscription();
  const isPremiumOrStaff =
    (effectiveUser != null && effectiveUser.role !== "Customer") ||
    subQuery.data?.isActive === true;

  const [showPremiumGate, setShowPremiumGate] = useState(false);
  const [compareList, setCompareList] = useState<CarResponseItem[]>([]);
  const [showCompare, setShowCompare] = useState(false);
  const [cappedPageSize, setCappedPageSize] = useState<number | null>(null);

  const toggleCompare = (car: CarResponseItem) => {
    setCompareList((prev) => {
      if (prev.some((c) => c.carID === car.carID))
        return prev.filter((c) => c.carID !== car.carID);
      if (prev.length >= 3) return prev;
      return [...prev, car];
    });
  };

  const pathname = usePathname() ?? "/cars";
  const searchParams = useSearchParams();
  const searchParamsKey = searchParams?.toString() ?? "";

  const { data: brandCars = [], isLoading: brandsLoading } = useBrandCarList();
  const { data: bodyTypes = [], isLoading: bodiesLoading } = useBodyTypeList();
  const { data: carStatuses = [] } = useCarStatusList();

  const [page, setPage] = useState(initialFilters?.page ?? 1);
  const pageSize = 12;

  const [search, setSearch] = useState(initialFilters?.search ?? "");
  const [debouncedSearch, setDebouncedSearch] = useState(
    initialFilters?.search ?? ""
  );
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [brandCode, setBrandCode] = useState(initialFilters?.brandCode ?? "");
  const [bodyCode, setBodyCode] = useState(initialFilters?.bodyCode ?? "");
  const [condition, setCondition] = useState(initialFilters?.condition ?? "");
  const [statusCodes, setStatusCodes] = useState<string[]>(
    initialFilters?.statusCodes?.length
      ? initialFilters.statusCodes
      : DEFAULT_STATUS_CODES
  );
  const [priceFrom, setPriceFrom] = useState<string>(
    initialFilters?.priceFrom ?? ""
  );
  const [priceTo, setPriceTo] = useState<string>(initialFilters?.priceTo ?? "");

  const seededQueryKey = useMemo(() => {
    const pFrom = parsePriceInput(initialFilters?.priceFrom ?? "");
    const pTo = parsePriceInput(initialFilters?.priceTo ?? "");
    const hasPriceError = Boolean(validatePriceRange(pFrom, pTo));
    const statuses = initialFilters?.statusCodes?.length
      ? initialFilters.statusCodes
      : DEFAULT_STATUS_CODES;
    return [
      "customer-cars",
      initialFilters?.page ?? 1,
      pageSize,
      initialFilters?.search ?? "",
      initialFilters?.brandCode ?? "",
      initialFilters?.bodyCode ?? "",
      hasPriceError ? undefined : pFrom,
      hasPriceError ? undefined : pTo,
      initialFilters?.condition ?? "",
      statuses,
    ] as const;
  }, [initialFilters]);

  useAuthRevalidateSeededQueries([seededQueryKey], serverSeededAt);

  // Theo dõi query string do chính replaceState ghi ra để tránh vòng lặp / ghi đè khi gõ nhanh
  const lastReplacedQueryRef = useRef<string | null>(null);

  const syncUrl = useCallback(
    (next: CarsFilterState) => {
      if (typeof window === "undefined") return;
      const qs = buildCarsQueryString(next);
      const nextUrl = qs ? `${pathname}?${qs}` : pathname;
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      if (nextUrl === currentUrl) return;
      lastReplacedQueryRef.current = qs;
      window.history.replaceState(null, "", nextUrl);
    },
    [pathname]
  );

  const latestFiltersRef = useRef<CarsFilterState>({
    page,
    search,
    brandCode,
    bodyCode,
    condition,
    statusCodes,
    priceFrom,
    priceTo,
  });
  latestFiltersRef.current = {
    page,
    search,
    brandCode,
    bodyCode,
    condition,
    statusCodes,
    priceFrom,
    priceTo,
  };

  const clearSearchDebounce = useCallback(() => {
    if (searchDebounceRef.current) {
      clearTimeout(searchDebounceRef.current);
      searchDebounceRef.current = null;
    }
  }, []);

  useEffect(() => clearSearchDebounce, [clearSearchDebounce]);

  const applyFilters = useCallback(
    (patch: Partial<CarsFilterState>) => {
      clearSearchDebounce();
      const next: CarsFilterState = {
        ...latestFiltersRef.current,
        ...patch,
      };
      setPage(next.page);
      setSearch(next.search);
      setDebouncedSearch(next.search);
      setBrandCode(next.brandCode);
      setBodyCode(next.bodyCode);
      setCondition(next.condition);
      setStatusCodes(next.statusCodes);
      setPriceFrom(next.priceFrom);
      setPriceTo(next.priceTo);
      syncUrl(next);
    },
    [clearSearchDebounce, syncUrl]
  );

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearch(value);
      clearSearchDebounce();
      searchDebounceRef.current = setTimeout(() => {
        const next: CarsFilterState = {
          ...latestFiltersRef.current,
          page: 1,
          search: value,
        };
        setPage(1);
        setDebouncedSearch(value);
        syncUrl(next);
      }, 400);
    },
    [clearSearchDebounce, syncUrl]
  );

  // Đồng bộ URL -> filter state khi điều hướng qua Link (/cars, /cars?...) hoặc nút Back/Forward
  useEffect(() => {
    if (typeof window !== "undefined") {
      const actualQs = new URLSearchParams(window.location.search).toString();
      if (actualQs !== searchParamsKey) {
        return;
      }
    }

    if (
      lastReplacedQueryRef.current !== null &&
      lastReplacedQueryRef.current === searchParamsKey
    ) {
      lastReplacedQueryRef.current = null;
      return;
    }

    lastReplacedQueryRef.current = null;
    clearSearchDebounce();
    const fromUrl = parseFiltersFromSearchParams(searchParams);
    setPage((prev) => (prev === fromUrl.page ? prev : fromUrl.page));
    setSearch((prev) => (prev === fromUrl.search ? prev : fromUrl.search));
    setDebouncedSearch((prev) =>
      prev === fromUrl.search ? prev : fromUrl.search
    );
    setBrandCode((prev) =>
      prev === fromUrl.brandCode ? prev : fromUrl.brandCode
    );
    setBodyCode((prev) => (prev === fromUrl.bodyCode ? prev : fromUrl.bodyCode));
    setCondition((prev) =>
      prev === fromUrl.condition ? prev : fromUrl.condition
    );
    setStatusCodes((prev) =>
      areStringArraysEqual(prev, fromUrl.statusCodes)
        ? prev
        : fromUrl.statusCodes
    );
    setPriceFrom((prev) =>
      prev === fromUrl.priceFrom ? prev : fromUrl.priceFrom
    );
    setPriceTo((prev) => (prev === fromUrl.priceTo ? prev : fromUrl.priceTo));
  }, [searchParamsKey, searchParams, clearSearchDebounce]);

  const priceFromNum = useMemo(() => parsePriceInput(priceFrom), [priceFrom]);
  const priceToNum = useMemo(() => parsePriceInput(priceTo), [priceTo]);
  const priceRangeError = useMemo(
    () => validatePriceRange(priceFromNum, priceToNum),
    [priceFromNum, priceToNum]
  );
  const effectivePriceFrom = priceRangeError ? undefined : priceFromNum;
  const effectivePriceTo = priceRangeError ? undefined : priceToNum;

  const brandOptions = useMemo(
    () => brandCars.map((b) => ({ value: b.brandCode, label: b.brandName })),
    [brandCars]
  );
  const bodyOptions = useMemo(
    () => bodyTypes.map((b) => ({ value: b.bodyCode, label: b.bodyName })),
    [bodyTypes]
  );
  const statusOptions = useMemo(
    () =>
      carStatuses
        .filter((s) => s.isActive)
        .map((s) => ({ value: s.statusCode, label: s.statusName })),
    [carStatuses]
  );

  const { data, isLoading, isPlaceholderData, error, refetch } = useQuery<
    CarResponse,
    Error
  >({
    queryKey: [
      "customer-cars",
      page,
      pageSize,
      debouncedSearch,
      brandCode,
      bodyCode,
      effectivePriceFrom,
      effectivePriceTo,
      condition,
      statusCodes,
    ],
    placeholderData: keepPreviousData,
    queryFn: () =>
      carRouteFn.getPaging({
        pageIndex: page,
        pageSize,
        search: debouncedSearch.trim(),
        brandCode: brandCode.trim(),
        bodyCode: bodyCode.trim(),
        ...(effectivePriceFrom !== undefined
          ? { priceFrom: effectivePriceFrom }
          : {}),
        ...(effectivePriceTo !== undefined
          ? { priceTo: effectivePriceTo }
          : {}),
        ...(condition ? { conditions: [condition] } : {}),
        ...(statusCodes.length ? { statusCodes } : {}),
      }),
  });

  const total = data?.totalCount ?? 0;
  const cars = data?.data ?? [];
  const detectedPageSize = data
    ? resolveEffectivePageSize({
        requestedPageSize: pageSize,
        returnedCount: cars.length,
        total,
        page,
      })
    : pageSize;

  useEffect(() => {
    setCappedPageSize(null);
  }, [effectiveUser?.id, isPremiumOrStaff]);

  useEffect(() => {
    if (!data || isPlaceholderData) return;
    if (detectedPageSize < pageSize) {
      setCappedPageSize(detectedPageSize);
    } else if (cars.length === pageSize) {
      setCappedPageSize(null);
    }
  }, [data, isPlaceholderData, detectedPageSize, pageSize, cars.length]);

  const effectivePageSize =
    detectedPageSize < pageSize
      ? detectedPageSize
      : (cappedPageSize ?? pageSize);
  const totalPages = computeTotalPages(total, effectivePageSize);

  useEffect(() => {
    if (!data || isPlaceholderData || isLoading || error) return;
    const clamped = clampPage(page, totalPages);
    if (clamped !== page) {
      applyFilters({ page: clamped });
    }
  }, [data, isPlaceholderData, isLoading, error, page, totalPages, applyFilters]);

  const isCapped =
    hydrated &&
    !isLoading &&
    !isPlaceholderData &&
    total > 0 &&
    effectivePageSize < pageSize &&
    !isPremiumOrStaff;

  const handleReset = () => {
    applyFilters({
      page: 1,
      search: "",
      brandCode: "",
      bodyCode: "",
      priceFrom: "",
      priceTo: "",
      condition: "",
      statusCodes: DEFAULT_STATUS_CODES,
    });
  };

  return (
    <>
      {showPremiumGate && (
        <PremiumGateModal
          featureTitle="Xem nhiều xe hơn mỗi trang"
          featureDescription="Với gói Premium, mỗi trang hiện 12 xe thay vì 10."
          onClose={() => setShowPremiumGate(false)}
        />
      )}
      {showCompare && compareList.length >= 2 && (
        <CompareModal
          cars={compareList}
          onClose={() => setShowCompare(false)}
        />
      )}

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-slate-900">Danh sách xe</h1>
          <p className="mt-1 text-sm text-slate-600">
            Lọc theo tên, hãng, kiểu dáng, tình trạng và khoảng giá
          </p>
        </div>

        <CarFilters
          search={search}
          brandCode={brandCode}
          bodyCode={bodyCode}
          condition={condition}
          statusCodes={statusCodes}
          priceFrom={priceFrom}
          priceTo={priceTo}
          priceRangeError={priceRangeError}
          brandOptions={brandOptions}
          bodyOptions={bodyOptions}
          statusOptions={statusOptions}
          brandsLoading={brandsLoading}
          bodiesLoading={bodiesLoading}
          onSearchChange={handleSearchChange}
          onBrandCodeChange={(v) => applyFilters({ page: 1, brandCode: v })}
          onBodyCodeChange={(v) => applyFilters({ page: 1, bodyCode: v })}
          onConditionChange={(v) => applyFilters({ page: 1, condition: v })}
          onStatusCodesChange={(v) => applyFilters({ page: 1, statusCodes: v })}
          onPriceFromChange={(v) => applyFilters({ page: 1, priceFrom: v })}
          onPriceToChange={(v) => applyFilters({ page: 1, priceTo: v })}
          onReset={handleReset}
        />

        {isLoading ? (
          <Loading label="Đang tải..." className="py-16" />
        ) : error ? (
          <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between">
            <span>
              {toFriendlyErrorMessage(error, "Không tải được danh sách xe.")}
            </span>
            <button
              type="button"
              onClick={() => void refetch()}
              className="self-start rounded-lg border border-red-300 bg-white px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50 sm:self-auto"
            >
              Thử lại
            </button>
          </div>
        ) : cars.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white px-6 py-12 text-center">
            <p className="text-base font-semibold text-slate-900">
              Không tìm thấy xe phù hợp
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Hãy thử điều chỉnh hoặc xoá bộ lọc để xem thêm xe.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-4 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Xoá bộ lọc
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {cars.map((car) => {
                const img = getImageSrc(car);
                return (
                  <CarCard
                    key={car.carID}
                    car={car}
                    img={img}
                    inCompare={compareList.some((c) => c.carID === car.carID)}
                    onToggleCompare={() => toggleCompare(car)}
                    inCart={hydrated && isInCart("car", car.carID)}
                    onAddToCart={() =>
                      void addCar({
                        carId: car.carID,
                        name: car.carName,
                        price: car.salePrice ?? car.price,
                        imagePath: img,
                      })
                    }
                  />
                );
              })}
            </div>

            <div className="mt-8 flex items-center justify-between">
              <button
                type="button"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 disabled:opacity-50"
                disabled={page <= 1}
                onClick={() => applyFilters({ page: Math.max(1, page - 1) })}
              >
                Trước
              </button>
              <div className="text-sm text-slate-600">
                Trang{" "}
                <strong className="font-semibold text-slate-900">{page}</strong>{" "}
                / {totalPages}
              </div>
              <button
                type="button"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 disabled:opacity-50"
                disabled={page >= totalPages}
                onClick={() =>
                  applyFilters({ page: Math.min(totalPages, page + 1) })
                }
              >
                Sau
              </button>
            </div>

            {isCapped && (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center">
                <p className="text-sm text-amber-800">
                  Tài khoản miễn phí xem tối đa{" "}
                  <strong>{effectivePageSize}</strong> xe mỗi trang.{" "}
                  <button
                    type="button"
                    className="font-semibold text-amber-700 underline"
                    onClick={() => setShowPremiumGate(true)}
                  >
                    Nâng cấp
                  </button>
                </p>
              </div>
            )}
          </>
        )}
      </div>

      <CompareBar
        compareList={compareList}
        onToggle={toggleCompare}
        onClear={() => setCompareList([])}
        onCompare={() => setShowCompare(true)}
      />
    </>
  );
}
