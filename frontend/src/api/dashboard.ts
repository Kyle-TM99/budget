import { api, ApiEnvelope, unwrap } from './client';
import type { LiabilitySummary } from './liabilities';
import type { SavingsSummary } from './savings';

export interface DashboardSummary {
  year: number;
  month: number;
  income: string;
  expense: string;
  net: string;
  byCategory: { categoryId: number; amount: string }[];
}

export interface NetWorth {
  assets: string;
  savingsAccumulated: string;
  liabilities: string;
  netWorth: string;
}

export interface UpcomingItem {
  kind: 'LIABILITY' | 'SAVINGS';
  refId: number;
  name: string;
  date: string;
  amount: string;
  dDay: number;
}

export interface DashboardOverview {
  monthly: DashboardSummary;
  netWorth: NetWorth;
  upcoming: UpcomingItem[];
  liabilities: LiabilitySummary[];
  savings: SavingsSummary[];
}

export const dashboardApi = {
  summary(year?: number, month?: number) {
    return unwrap(api.get<ApiEnvelope<DashboardSummary>>('/dashboard/summary', { params: { year, month } }));
  },
  overview(year?: number, month?: number) {
    return unwrap(api.get<ApiEnvelope<DashboardOverview>>('/dashboard/overview', { params: { year, month } }));
  },
};
