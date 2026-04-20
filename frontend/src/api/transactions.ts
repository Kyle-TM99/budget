import { api, ApiEnvelope, unwrap } from './client';

export type TransactionType = 'INCOME' | 'EXPENSE' | 'TRANSFER';

export interface Transaction {
  id: number;
  accountId: number;
  categoryId: number | null;
  type: TransactionType;
  amount: string;
  occurredOn: string;
  memo?: string | null;
}

export interface TransactionInput {
  accountId: number;
  categoryId?: number | null;
  type: TransactionType;
  amount: number;
  occurredOn: string;
  memo?: string;
}

export interface TransactionQuery {
  from?: string;
  to?: string;
  type?: TransactionType;
  categoryId?: number;
}

export const transactionsApi = {
  list(query: TransactionQuery = {}) {
    return unwrap(api.get<ApiEnvelope<Transaction[]>>('/transactions', { params: query }));
  },
  create(payload: TransactionInput) {
    return unwrap(api.post<ApiEnvelope<Transaction>>('/transactions', payload));
  },
  update(id: number, payload: TransactionInput) {
    return unwrap(api.put<ApiEnvelope<Transaction>>(`/transactions/${id}`, payload));
  },
  remove(id: number) {
    return unwrap(api.delete<ApiEnvelope<void>>(`/transactions/${id}`));
  },
};
