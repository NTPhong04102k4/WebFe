export type LoyaltyRankCode = "Dong" | "Bac" | "Vang" | "BachKim" | (string & {});

export interface LoyaltyTransactionResponse {
  sourceType: string;
  sourceRef: string;
  rankPoints: number;
  redeemablePoints: number;
  note?: string | null;
  createdDate: string;
}

export interface LoyaltySummaryResponse {
  rankPoints: number;
  redeemablePoints: number;
  rank: LoyaltyRankCode;
  rankLabel: string;
  serviceDiscountPercent: number;
  nextRankLabel?: string | null;
  pointsToNextRank?: number | null;
  recentTransactions: LoyaltyTransactionResponse[];
}
