import { api, ApiEnvelope, unwrap } from './client';

export type AccountType = 'CASH' | 'BANK' | 'CARD';

export interface Account {
  id: number;
  name: string;
  type: AccountType;
  initialBalance: string;
}

export interface AccountInput {
  name: string;
  type: AccountType;
  initialBalance: number;
}

export const accountsApi = {
  list() {
    return unwrap(api.get<ApiEnvelope<Account[]>>('/accounts'));
  },
  create(payload: AccountInput) {
    return unwrap(api.post<ApiEnvelope<Account>>('/accounts', payload));
  },
  update(id: number, payload: AccountInput) {
    return unwrap(api.put<ApiEnvelope<Account>>(`/accounts/${id}`, payload));
  },
  remove(id: number) {
    return unwrap(api.delete<ApiEnvelope<void>>(`/accounts/${id}`));
  },
};
