import { api, ApiEnvelope, unwrap } from './client';

export type LiabilityType =
  | 'MORTGAGE'
  | 'CREDIT_LOAN'
  | 'CARD_INSTALLMENT'
  | 'OVERDRAFT'
  | 'PERSONAL'
  | 'OTHER';

export type RepaymentMethod =
  | 'EQUAL_PAYMENT'
  | 'EQUAL_PRINCIPAL'
  | 'INTEREST_ONLY'
  | 'LUMP_SUM';

export interface LiabilitySummary {
  id: number;
  name: string;
  type: LiabilityType;
  principalAmount: string;
  interestRate: string;
  repaymentMethod: RepaymentMethod;
  startedOn: string;
  maturityDate: string | null;
  paymentDay: number | null;
  linkedAccountId: number | null;
  memo: string | null;
  closed: boolean;
  paidPrincipal: string;
  paidInterest: string;
  currentBalance: string;
  progressPercent: number;
  nextDueDate: string | null;
  nextDueAmount: string | null;
  dDayToNextDue: number | null;
}

export interface ScheduleRow {
  seq: number;
  dueDate: string;
  principal: string;
  interest: string;
  total: string;
  balance: string;
}

export interface LiabilityRepayment {
  id: number;
  liabilityId: number;
  paidOn: string;
  principalAmount: string;
  interestAmount: string;
  totalAmount: string;
  transactionId: number | null;
  memo: string | null;
}

export interface LiabilityDetail {
  summary: LiabilitySummary;
  schedule: ScheduleRow[];
  repayments: LiabilityRepayment[];
}

export interface LiabilityInput {
  name: string;
  type: LiabilityType;
  principalAmount: number;
  interestRate: number;
  repaymentMethod: RepaymentMethod;
  startedOn: string;
  maturityDate?: string | null;
  paymentDay?: number | null;
  linkedAccountId?: number | null;
  memo?: string;
}

export interface RepaymentInput {
  paidOn: string;
  principalAmount: number;
  interestAmount: number;
  accountId?: number | null;
  memo?: string;
}

export const liabilitiesApi = {
  list() {
    return unwrap(api.get<ApiEnvelope<LiabilitySummary[]>>('/liabilities'));
  },
  detail(id: number) {
    return unwrap(api.get<ApiEnvelope<LiabilityDetail>>(`/liabilities/${id}`));
  },
  create(payload: LiabilityInput) {
    return unwrap(api.post<ApiEnvelope<LiabilitySummary>>('/liabilities', payload));
  },
  update(id: number, payload: LiabilityInput) {
    return unwrap(api.put<ApiEnvelope<LiabilitySummary>>(`/liabilities/${id}`, payload));
  },
  remove(id: number) {
    return unwrap(api.delete<ApiEnvelope<void>>(`/liabilities/${id}`));
  },
  close(id: number) {
    return unwrap(api.post<ApiEnvelope<LiabilitySummary>>(`/liabilities/${id}/close`));
  },
  addRepayment(id: number, payload: RepaymentInput) {
    return unwrap(api.post<ApiEnvelope<LiabilityRepayment>>(`/liabilities/${id}/repayments`, payload));
  },
  removeRepayment(id: number, repaymentId: number) {
    return unwrap(api.delete<ApiEnvelope<void>>(`/liabilities/${id}/repayments/${repaymentId}`));
  },
};

export const LIABILITY_TYPE_LABEL: Record<LiabilityType, string> = {
  MORTGAGE: '주택담보대출',
  CREDIT_LOAN: '신용대출',
  CARD_INSTALLMENT: '카드 할부',
  OVERDRAFT: '마이너스 통장',
  PERSONAL: '개인 차용',
  OTHER: '기타',
};

export const REPAYMENT_METHOD_LABEL: Record<RepaymentMethod, string> = {
  EQUAL_PAYMENT: '원리금 균등',
  EQUAL_PRINCIPAL: '원금 균등',
  INTEREST_ONLY: '만기 일시(이자 분납)',
  LUMP_SUM: '일시 상환',
};
