"use client";

import Link from "next/link";
import {
  Award,
  Crown,
  Gift,
  History,
  Info,
  Percent,
  RefreshCw,
  ShoppingBag,
  Sparkles,
} from "lucide-react";

import { useMyLoyalty } from "@soldcars/shared/query/loyalty/useLoyaltyQuery";
import {
  computeRankProgressPercent,
  formatLoyaltyDate,
  formatSignedPoints,
  getLoyaltySourceLabel,
  getRankVisual,
  LOYALTY_REDEEM_COST,
} from "./loyaltyHelpers";

export default function LoyaltyPage() {
  const loyalty = useMyLoyalty();

  if (loyalty.isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-44 animate-pulse rounded-2xl bg-slate-200" />
        <div className="grid gap-4 sm:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
        <div className="h-56 animate-pulse rounded-xl bg-slate-100" />
      </div>
    );
  }

  if (loyalty.isError || !loyalty.data) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
        <p className="text-sm font-medium text-red-700">
          Không thể tải thông tin điểm thành viên. Vui lòng thử lại.
        </p>
        <button
          type="button"
          onClick={() => void loyalty.refetch()}
          className="mt-3 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
        >
          <RefreshCw className="h-4 w-4" />
          Thử lại
        </button>
      </div>
    );
  }

  const data = loyalty.data;
  const visual = getRankVisual(data.rank);
  const progress = computeRankProgressPercent(data);
  const rankDisplay = data.rankLabel || visual.label;
  const hasEnoughToRedeem = data.redeemablePoints >= LOYALTY_REDEEM_COST && data.rank !== "Dong";

  return (
    <div className="space-y-6">
      {/* Thẻ hạng thành viên */}
      <div className={`rounded-2xl bg-gradient-to-br p-6 text-white shadow-md ${visual.gradient}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
              <Crown className="h-3.5 w-3.5" />
              Hạng thành viên
            </div>
            <h2 className="mt-2 text-3xl font-extrabold">{rankDisplay}</h2>
            <p className="mt-1 text-sm text-white/85">
              Ưu đãi dịch vụ &amp; phụ kiện theo hạng:{" "}
              <strong>{data.serviceDiscountPercent}%</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loyalty.refetch()}
            disabled={loyalty.isFetching}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/25 disabled:opacity-60"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loyalty.isFetching ? "animate-spin" : ""}`} />
            Làm mới
          </button>
        </div>

        {/* Thanh tiến độ lên hạng */}
        <div className="mt-5">
          <div className="flex items-center justify-between text-xs text-white/90">
            <span>Điểm hạng tích lũy: {data.rankPoints.toLocaleString("vi-VN")} điểm</span>
            {data.nextRankLabel && data.pointsToNextRank != null ? (
              <span>
                Còn <strong>{data.pointsToNextRank.toLocaleString("vi-VN")}</strong> điểm lên hạng{" "}
                <strong>{data.nextRankLabel}</strong>
              </span>
            ) : (
              <span>Bạn đã đạt hạng cao nhất</span>
            )}
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full rounded-full bg-white transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Chỉ số điểm */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
            <Award className="h-4 w-4 text-blue-600" />
            Điểm hạng trọn đời
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {data.rankPoints.toLocaleString("vi-VN")}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Tính từ mọi nguồn (mua xe, dịch vụ, đánh giá, gói Premium).
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
            <Gift className="h-4 w-4 text-emerald-600" />
            Điểm khả dụng đổi ưu đãi
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-700">
            {data.redeemablePoints.toLocaleString("vi-VN")}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Cần tối thiểu {LOYALTY_REDEEM_COST} điểm từ giao dịch (không gồm điểm Premium).
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-slate-500">
            <Percent className="h-4 w-4 text-amber-600" />
            Ưu đãi dịch vụ / phụ kiện
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {data.serviceDiscountPercent}%
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {hasEnoughToRedeem
              ? "Đủ điểm hạng & điểm đổi ưu đãi."
              : "Tích thêm điểm qua mua xe, bảo dưỡng và đánh giá."}
          </p>
        </div>
      </div>

      {/* Quy tắc tích điểm */}
      <div className="rounded-xl border border-blue-100 bg-blue-50/60 p-4">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
          <div className="space-y-1 text-sm text-slate-700">
            <p className="font-semibold text-slate-900">Cách tích lũy và nâng hạng</p>
            <ul className="list-disc space-y-1 pl-4 text-xs text-slate-600">
              <li>Mua xe: 1 điểm / 5.000.000đ giá trị đơn (tối đa 200 điểm/đơn).</li>
              <li>Dịch vụ xưởng &amp; phụ kiện: 1 điểm / 100.000đ.</li>
              <li>Đánh giá xác thực: +2 điểm; giới thiệu bạn bè: +20 điểm.</li>
              <li>Đăng ký gói Premium: cộng điểm hạng hàng tháng/năm để lên hạng nhanh hơn.</li>
            </ul>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/premium"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Xem gói thành viên Premium
              </Link>
              <Link
                href="/cars"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:underline"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Khám phá xe đang bán
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Lịch sử giao dịch điểm */}
      <div className="rounded-xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-slate-500" />
            <h3 className="font-semibold text-slate-900">20 giao dịch điểm gần nhất</h3>
          </div>
          <span className="text-xs text-slate-500">
            {data.recentTransactions.length} giao dịch
          </span>
        </div>

        {data.recentTransactions.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Chưa có giao dịch điểm nào. Hoàn tất đơn hàng hoặc dịch vụ xưởng để bắt đầu tích điểm.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {data.recentTransactions.map((tx, idx) => (
              <div
                key={`${tx.sourceType}-${tx.sourceRef}-${tx.createdDate}-${idx}`}
                className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium text-slate-900">
                      {getLoyaltySourceLabel(tx.sourceType)}
                    </span>
                    {tx.sourceRef ? (
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-600">
                        {tx.sourceRef}
                      </span>
                    ) : null}
                  </div>
                  {tx.note ? (
                    <p className="mt-0.5 text-xs text-slate-600">{tx.note}</p>
                  ) : null}
                  <p className="mt-0.5 text-xs text-slate-400">
                    {formatLoyaltyDate(tx.createdDate)}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-3 text-right">
                  <div>
                    <div className="text-xs text-slate-400">Điểm hạng</div>
                    <div
                      className={`text-sm font-semibold ${
                        tx.rankPoints >= 0 ? "text-blue-700" : "text-red-600"
                      }`}
                    >
                      {formatSignedPoints(tx.rankPoints)}
                    </div>
                  </div>
                  <div className="h-7 w-px bg-slate-200" />
                  <div>
                    <div className="text-xs text-slate-400">Điểm đổi</div>
                    <div
                      className={`text-sm font-semibold ${
                        tx.redeemablePoints > 0
                          ? "text-emerald-700"
                          : tx.redeemablePoints < 0
                            ? "text-red-600"
                            : "text-slate-400"
                      }`}
                    >
                      {formatSignedPoints(tx.redeemablePoints)}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
