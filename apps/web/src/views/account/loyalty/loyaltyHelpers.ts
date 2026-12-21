import type { LoyaltySummaryResponse } from "@soldcars/shared/services/api/functions/loyalty/loyalty.types";

export interface RankVisual {
  label: string;
  gradient: string;
  badgeClass: string;
  minPoints: number;
  nextPoints: number | null;
}

export const LOYALTY_REDEEM_COST = 150;
export const LOYALTY_MAX_DISCOUNT_VND = 50_000_000;

export const RANK_VISUALS: Record<string, RankVisual> = {
  Dong: {
    label: "Đồng",
    gradient: "from-amber-700 to-amber-900",
    badgeClass: "bg-amber-100 text-amber-800",
    minPoints: 0,
    nextPoints: 150,
  },
  Bac: {
    label: "Bạc",
    gradient: "from-slate-500 to-slate-700",
    badgeClass: "bg-slate-200 text-slate-800",
    minPoints: 150,
    nextPoints: 500,
  },
  Vang: {
    label: "Vàng",
    gradient: "from-amber-500 to-yellow-600",
    badgeClass: "bg-yellow-100 text-yellow-800",
    minPoints: 500,
    nextPoints: 1500,
  },
  BachKim: {
    label: "Bạch Kim",
    gradient: "from-blue-600 to-indigo-700",
    badgeClass: "bg-blue-100 text-blue-800",
    minPoints: 1500,
    nextPoints: null,
  },
};

export const LOYALTY_SOURCE_LABELS: Record<string, string> = {
  CarPurchase: "Mua xe",
  Order: "Đơn hàng",
  Service: "Dịch vụ xưởng",
  WorkOrder: "Phiếu sửa chữa",
  Review: "Đánh giá",
  Referral: "Giới thiệu bạn bè",
  PremiumPlan: "Gói thành viên Premium",
  Premium: "Gói thành viên Premium",
  Redeem: "Đổi mã ưu đãi",
  Adjustment: "Điều chỉnh điểm",
};

export function getRankVisual(rank?: string | null): RankVisual {
  if (!rank) return RANK_VISUALS.Dong;
  return RANK_VISUALS[rank] ?? RANK_VISUALS.Dong;
}

export function getLoyaltySourceLabel(sourceType?: string | null): string {
  if (!sourceType) return "Giao dịch điểm";
  return LOYALTY_SOURCE_LABELS[sourceType] ?? sourceType;
}

export function computeRankProgressPercent(summary: Pick<LoyaltySummaryResponse, "rank" | "rankPoints" | "pointsToNextRank">): number {
  if (summary.pointsToNextRank == null || summary.pointsToNextRank <= 0) {
    return 100;
  }
  const visual = getRankVisual(summary.rank);
  const target = summary.rankPoints + summary.pointsToNextRank;
  const span = Math.max(1, target - visual.minPoints);
  const gained = Math.max(0, summary.rankPoints - visual.minPoints);
  return Math.min(100, Math.max(0, Math.round((gained / span) * 100)));
}

export function formatSignedPoints(points: number): string {
  if (points > 0) return `+${points.toLocaleString("vi-VN")}`;
  if (points < 0) return points.toLocaleString("vi-VN");
  return "0";
}

export function formatLoyaltyDate(iso?: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}
