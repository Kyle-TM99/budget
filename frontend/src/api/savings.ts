import { api, ApiEnvelope, unwrap } from './client';

export type SavingsType = 'TIME_DEPOSIT' | 'INSTALLMENT_SAVINGS' | 'FREE_SAVINGS';
export type InterestType = 'SIMPLE' | 'COMPOUND';
export type TaxType = 'TAXABLE' | 'PREFERENTIAL' | 'TAX_FREE';

export interface SavingsSummary {
  id: number;
  name: string;
  type: SavingsType;
  principalAmount: string;
  monthlyContribution: string;
  interestRate: string;
  interestType: InterestType;
  taxType: TaxType;
  startedOn: string;
  maturityDate: string;
  depositDay: number | null;
  linkedAccountId: number | null;
  memo: string | null;
  closed: boolean;
  accumulated: string;
  targetContribution: string;
  expectedInterest: string;
  expectedTax: string;
  expectedPayout: string;
  progressPercent: number;
  dDayToMaturity: number | null;
}

export interface SavingsContribution {
  id: number;
  savingsPlanId: number;
  paidOn: string;
  amount: string;
  transactionId: number | null;
  memo: string | null;
}

export interface SavingsDetail {
  summary: SavingsSummary;
  contributions: SavingsContribution[];
}

export interface SavingsInput {
  name: string;
  type: SavingsType;
  principalAmount: number;
  monthlyContribution: number;
  interestRate: number;
  interestType: InterestType;
  taxType: TaxType;
  startedOn: string;
  maturityDate: string;
  depositDay?: number | null;
  linkedAccountId?: number | null;
  memo?: string;
}

export interface ContributionInput {
  paidOn: string;
  amount: number;
  accountId?: number | null;
  memo?: string;
}

export const savingsApi = {
  list() {
    return unwrap(api.get<ApiEnvelope<SavingsSummary[]>>('/savings'));
  },
  detail(id: number) {
    return unwrap(api.get<ApiEnvelope<SavingsDetail>>(`/savings/${id}`));
  },
  create(payload: SavingsInput) {
    return unwrap(api.post<ApiEnvelope<SavingsSummary>>('/savings', payload));
  },
  update(id: number, payload: SavingsInput) {
    return unwrap(api.put<ApiEnvelope<SavingsSummary>>(`/savings/${id}`, payload));
  },
  remove(id: number) {
    return unwrap(api.delete<ApiEnvelope<void>>(`/savings/${id}`));
  },
  close(id: number) {
    return unwrap(api.post<ApiEnvelope<SavingsSummary>>(`/savings/${id}/close`));
  },
  addContribution(id: number, payload: ContributionInput) {
    return unwrap(api.post<ApiEnvelope<SavingsContribution>>(`/savings/${id}/contributions`, payload));
  },
  removeContribution(id: number, contributionId: number) {
    return unwrap(api.delete<ApiEnvelope<void>>(`/savings/${id}/contributions/${contributionId}`));
  },
};

export const SAVINGS_TYPE_LABEL: Record<SavingsType, string> = {
  TIME_DEPOSIT: '정기예금',
  INSTALLMENT_SAVINGS: '정기적금',
  FREE_SAVINGS: '자유적금',
};

export const INTEREST_TYPE_LABEL: Record<InterestType, string> = {
  SIMPLE: '단리',
  COMPOUND: '월복리',
};

export const TAX_TYPE_LABEL: Record<TaxType, string> = {
  TAXABLE: '일반과세 (15.4%)',
  PREFERENTIAL: '세금우대 (9.5%)',
  TAX_FREE: '비과세',
};
