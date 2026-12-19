"use client";

import { useApiQuery } from "@/hooks/use-api-query";
import { useApiMutation } from "@/hooks/use-api-mutation";
import { creditScoringApi } from "./api";
import {
  ApproveLoanPayload,
  ApproveLoanResult,
  DisburseLoanResult,
  RepayLoanResult,
} from "./types";
import { CreditScoreDetail, LoanRecommendation } from "@/types";

const EMPTY_LOANS: LoanRecommendation[] = [];
const EMPTY_SCORES: any[] = [];

const DEFAULT_CREDIT_SCORE: CreditScoreDetail = {
  id: "snapshot-01",
  userId: "user-01",
  totalSkredit: 92.5,
  score: 92.5,
  grade: "GRADE_A_LAYAK_MODAL",
  details: {
    jastipScore: 80,
    miniJobScore: 100,
    harvestScore: 90,
    selfiePoWScore: 100,
    inclusionScore: 100,
    calculatedAt: "2026-01-01T00:00:00Z",
  },
  breakdown: {
    jastipScore: 80,
    minijobScore: 100,
    hasilbumiScore: 90,
    selfieScore: 100,
    inklusiScore: 100,
  },
  createdAt: "2026-01-01T00:00:00Z",
};

export function useMyCreditScore() {
  return useApiQuery<CreditScoreDetail>("/credit-scoring/me", {
    fallbackData: DEFAULT_CREDIT_SCORE,
  });
}

export function usePekonCreditScores(pekonId: string) {
  return useApiQuery<any[]>(
    pekonId ? `/credit-scoring/pekon/${pekonId}` : null,
    {
      fallbackData: EMPTY_SCORES,
    }
  );
}

export function useEligibleLoans(pekonId?: string) {
  return useApiQuery<LoanRecommendation[]>("/credit-scoring/loans/eligible", {
    params: pekonId ? { pekonId } : undefined,
    fallbackData: EMPTY_LOANS,
  });
}

export function useActiveLoans(params?: { pekonId?: string; status?: string }) {
  return useApiQuery<LoanRecommendation[]>("/credit-scoring/loans/active", {
    params,
    fallbackData: EMPTY_LOANS,
  });
}

export function useCreditScoringActions() {
  const approveMutation = useApiMutation<ApproveLoanResult, { loanId: string; payload: ApproveLoanPayload }>(
    ({ loanId, payload }) => creditScoringApi.approveLoan(loanId, payload),
    {
      successMessage: "Plafon modal kerja tanpa agunan berhasil disetujui BUMDes.",
    }
  );

  const disburseMutation = useApiMutation<DisburseLoanResult, string>(
    (loanId) => creditScoringApi.disburseLoan(loanId),
    {
      successMessage: "Pencairan modal kerja bergulir sukses disalurkan ke warga.",
    }
  );

  const repayMutation = useApiMutation<RepayLoanResult, string>(
    (loanId) => creditScoringApi.repayLoan(loanId),
    {
      successMessage: "Pencatatan pengembalian/pelunasan modal bergulir sukses.",
    }
  );

  return {
    approveLoan: approveMutation.mutate,
    isApproving: approveMutation.isLoading,
    disburseLoan: disburseMutation.mutate,
    isDisbursing: disburseMutation.isLoading,
    repayLoan: repayMutation.mutate,
    isRepaying: repayMutation.isLoading,
  };
}
