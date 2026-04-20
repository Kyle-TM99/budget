import { api, ApiEnvelope, unwrap } from './client';

export interface Budget {
  id: number;
  categoryId: number;
  year: number;
  month: number;
  amount: string;
}

export interface BudgetInput {
  categoryId: number;
  year: number;
  month: number;
  amount: number;
}

export const budgetsApi = {
  list(year?: number, month?: number) {
    return unwrap(api.get<ApiEnvelope<Budget[]>>('/budgets', { params: { year, month } }));
  },
  upsert(payload: BudgetInput) {
    return unwrap(api.post<ApiEnvelope<Budget>>('/budgets', payload));
  },
  remove(id: number) {
    return unwrap(api.delete<ApiEnvelope<void>>(`/budgets/${id}`));
  },
};
