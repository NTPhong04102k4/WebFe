"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Eye, Send, Star, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Modal, notify } from "@ntphong04102k4/core-sdk";

import { carRouteFn } from "@soldcars/shared/services/api/functions/Cars/Routes.Fn";
import {
  useCarReviews,
  useCarReviewStats,
  useMyCarReview,
  useReviewMutations,
} from "@soldcars/shared/query/review/useReviewQueries";
import type { CarResponseItem } from "@soldcars/shared/shared/types/Reponse/Car";

function getImageSrc(car?: Partial<CarResponseItem> | null): string | undefined {
  if (!car) return undefined;
  const primary = car.primaryImagePath;
  if (typeof primary === "string" && primary.trim()) return primary;

  const images = car.imagePaths;
  if (Array.isArray(images)) {
    return images.find((item) => typeof item === "string" && item.trim());
  }

  if (typeof images === "string" && images.trim()) {
    try {
      const parsed = JSON.parse(images);
      if (Array.isArray(parsed)) {
        return parsed.find((item) => typeof item === "string" && item.trim());
      }
    } catch {
      return images;
    }
  }

  return undefined;
}

function StarPicker({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const [hovered, setHovered] = useState<number | null>(null);
  const active = hovered ?? value;
  return (
    <div className="mt-1.5 flex gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <button
          key={s}
          type="button"
          onClick={() => onChange(s)}
          onMouseEnter={() => setHovered(s)}
          onMouseLeave={() => setHovered(null)}
          className="p-0.5 focus:outline-none"
          aria-label={`${s} sao`}
        >
          <Star
            className={`h-7 w-7 transition-colors ${s <= active ? "fill-amber-400 text-amber-400" : "fill-none text-slate-300"}`}
          />
        </button>
      ))}
      <span className="ml-2 self-center text-sm text-slate-500">{value} sao</span>
    </div>
  );
}

function parseCarId(value: string | null | undefined) {
  const id = Number(value);
  return Number.isFinite(id) && id > 0 ? id : null;
}

export default function CustomerReviewsPage() {
  const router = useRouter();
  const params = useParams<{ carId?: string }>();
  const selectedCarId = useMemo(() => parseCarId(params?.carId), [params?.carId]);

  const [overallRating, setOverallRating] = useState(5);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [pros, setPros] = useState("");
  const [cons, setCons] = useState("");
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  const { createCarReview, updateCarReview, deleteCarReview } = useReviewMutations();

  const selectedCar = useQuery({
    queryKey: ["review-car-detail", selectedCarId],
    queryFn: ({ signal }) => carRouteFn.getDetail(selectedCarId!, { signal }),
    enabled: selectedCarId != null,
  });

  const reviews = useCarReviews({
    carId: selectedCarId ?? 0,
    page: 1,
    pageSize: 20,
    status: "Approved",
  });
  const stats = useCarReviewStats(selectedCarId);
  const myReview = useMyCarReview(selectedCarId);

  useEffect(() => {
    if (myReview.data) {
      const review = myReview.data;
      setOverallRating(review.overallRating);
      setTitle(review.title ?? "");
      setContent(review.content);
      setPros(review.pros ?? "");
      setCons(review.cons ?? "");
      return;
    }

    if (myReview.data === null) {
      setOverallRating(5);
      setTitle("");
      setContent("");
      setPros("");
      setCons("");
    }
  }, [myReview.data]);

  useEffect(() => {
    if (!selectedCarId) {
      router.replace("/cars");
    }
  }, [selectedCarId, router]);

  if (!selectedCarId) {
    return null;
  }

  const isPending = createCarReview.isPending || updateCarReview.isPending;
  const isExistingReview = Boolean(myReview.data?.reviewID);
  const car = selectedCar.data as Partial<CarResponseItem> | undefined;
  const carName = car?.carName ?? `Xe #${selectedCarId}`;
  const carImage = getImageSrc(car);

  const submit = () => {
    if (!content.trim()) {
      notify.info("Vui lòng nhập nội dung đánh giá");
      return;
    }

    const body = {
      carID: selectedCarId,
      overallRating,
      title: title.trim() || null,
      content: content.trim(),
      pros: pros.trim() || null,
      cons: cons.trim() || null,
    };

    if (myReview.data?.reviewID) {
      updateCarReview.mutate(
        { id: myReview.data.reviewID, body },
        { onSuccess: () => notify.success("Đã cập nhật đánh giá") }
      );
      return;
    }

    createCarReview.mutate(body, {
      onSuccess: () => {
        setTitle("");
        setContent("");
        setPros("");
        setCons("");
        notify.success("Đã gửi đánh giá, vui lòng chờ duyệt");
      },
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link href="/cars" className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 hover:underline">
          <ArrowLeft className="h-4 w-4" />
          Quay lại danh sách xe
        </Link>
        <Link href={`/cars/${selectedCarId}`} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900">
          <Eye className="h-4 w-4" />
          Xem chi tiết xe
        </Link>
      </div>

      <div className="mb-6 overflow-hidden rounded-xl border border-slate-200 bg-white">
        <div className="grid gap-0 sm:grid-cols-[220px_1fr]">
          <div className="aspect-[4/3] bg-slate-100 sm:aspect-auto">
            {carImage ? (
              <img src={carImage} alt={carName} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full min-h-40 items-center justify-center text-sm text-slate-400">
                Không có ảnh
              </div>
            )}
          </div>
          <div className="p-5">
            <p className="text-sm font-medium text-blue-700">Đánh giá cho xe</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">{carName}</h1>
            {selectedCar.isLoading ? (
              <p className="mt-2 text-sm text-slate-500">Đang tải thông tin xe...</p>
            ) : null}
            {stats.data ? (
              <p className="mt-2 text-sm text-slate-600">
                Trung bình {stats.data.averageRating}/5 từ {stats.data.reviewCount} đánh giá đã duyệt
              </p>
            ) : null}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="font-semibold text-slate-900">
            {isExistingReview ? "Cập nhật đánh giá của bạn" : "Viết đánh giá cho xe này"}
          </h2>
          {isExistingReview ? (
            <p className="mt-1 text-xs text-amber-600">
              Bạn đã có đánh giá cho xe này. Chỉnh sửa và lưu để cập nhật.
            </p>
          ) : null}

          <div className="mt-4">
            <span className="text-sm font-medium text-slate-700">Điểm tổng thể</span>
            <StarPicker value={overallRating} onChange={setOverallRating} />
          </div>

          <label className="mt-4 block">
            <span className="text-sm font-medium text-slate-700">Tiêu đề</span>
            <input
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>

          <label className="mt-4 block">
            <span className="text-sm font-medium text-slate-700">Nội dung</span>
            <textarea
              className="mt-1 w-full rounded-lg border px-3 py-2 text-sm"
              rows={4}
              value={content}
              onChange={(event) => setContent(event.target.value)}
            />
          </label>

          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <textarea
              className="rounded-lg border px-3 py-2 text-sm"
              rows={3}
              placeholder="Ưu điểm"
              value={pros}
              onChange={(event) => setPros(event.target.value)}
            />
            <textarea
              className="rounded-lg border px-3 py-2 text-sm"
              rows={3}
              placeholder="Nhược điểm"
              value={cons}
              onChange={(event) => setCons(event.target.value)}
            />
          </div>

          <div className="mt-5 flex gap-2">
            <button
              type="button"
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-50"
              disabled={isPending || myReview.isLoading}
              onClick={submit}
            >
              <Send className="h-4 w-4" />
              {isPending ? "Đang lưu..." : isExistingReview ? "Cập nhật đánh giá" : "Gửi đánh giá"}
            </button>
            {isExistingReview && (
              <button
                type="button"
                className="inline-flex items-center gap-1.5 rounded-lg border border-red-300 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                disabled={deleteCarReview.isPending}
                onClick={() => setConfirmDeleteOpen(true)}
              >
                <Trash2 className="h-4 w-4" />
                Xóa
              </button>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white">
          <div className="border-b p-5">
            <h2 className="font-semibold text-slate-900">Đánh giá đã duyệt của xe này</h2>
            {stats.data ? (
              <p className="mt-1 text-sm text-slate-600">
                Trung bình {stats.data.averageRating}/5 từ {stats.data.reviewCount} đánh giá
              </p>
            ) : null}
          </div>
          <div className="divide-y">
            {reviews.isLoading ? (
              <div className="p-6 text-center text-slate-600">Đang tải...</div>
            ) : (reviews.data?.data ?? []).length === 0 ? (
              <div className="p-6 text-center text-slate-600">Chưa có đánh giá đã duyệt.</div>
            ) : (
              (reviews.data?.data ?? []).map((review) => (
                <div key={review.reviewID} className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="font-semibold text-slate-900">{review.title ?? review.carName}</div>
                      <div className="mt-1 text-sm text-slate-500">
                        {review.reviewerName ?? "Khách hàng"} - {review.overallRating}/5 sao
                      </div>
                    </div>
                    <div className="text-xs text-slate-500">
                      {new Date(review.createdDate).toLocaleDateString("vi-VN")}
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate-700">{review.content}</p>
                  {review.pros || review.cons ? (
                    <div className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                      {review.pros ? (
                        <div className="rounded-lg bg-green-50 p-3 text-green-800">
                          Ưu điểm: {review.pros}
                        </div>
                      ) : null}
                      {review.cons ? (
                        <div className="rounded-lg bg-amber-50 p-3 text-amber-800">
                          Nhược điểm: {review.cons}
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <Modal
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        title="Xác nhận xóa đánh giá"
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <button
              type="button"
              disabled={deleteCarReview.isPending}
              onClick={() => setConfirmDeleteOpen(false)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm text-slate-700 hover:bg-slate-50"
            >
              <X className="h-4 w-4" />
              Hủy
            </button>
            <button
              type="button"
              disabled={deleteCarReview.isPending}
              onClick={() => {
                if (!myReview.data?.reviewID) return;
                deleteCarReview.mutate(myReview.data.reviewID, {
                  onSuccess: () => {
                    notify.info("Đã xóa đánh giá");
                    setOverallRating(5);
                    setTitle("");
                    setContent("");
                    setPros("");
                    setCons("");
                    setConfirmDeleteOpen(false);
                  },
                });
              }}
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
            >
              <Trash2 className="h-4 w-4" />
              {deleteCarReview.isPending ? "Đang xóa..." : "Xóa đánh giá"}
            </button>
          </div>
        }
      >
        <p className="text-sm text-slate-600">
          Bạn có chắc muốn xóa đánh giá của mình cho xe này không?
        </p>
      </Modal>
    </div>
  );
}
