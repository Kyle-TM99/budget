import { api, ApiEnvelope, unwrap } from './client';

export type CategoryType = 'INCOME' | 'EXPENSE';

export interface Category {
  id: number;
  name: string;
  type: CategoryType;
  color?: string | null;
}

export interface CategoryInput {
  name: string;
  type: CategoryType;
  color?: string;
}

export const categoriesApi = {
  list() {
    return unwrap(api.get<ApiEnvelope<Category[]>>('/categories'));
  },
  create(payload: CategoryInput) {
    return unwrap(api.post<ApiEnvelope<Category>>('/categories', payload));
  },
  update(id: number, payload: CategoryInput) {
    return unwrap(api.put<ApiEnvelope<Category>>(`/categories/${id}`, payload));
  },
  remove(id: number) {
    return unwrap(api.delete<ApiEnvelope<void>>(`/categories/${id}`));
  },
};
