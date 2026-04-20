import { api, ApiEnvelope, unwrap } from './client';
import type { User } from '@/stores/auth-store';

export interface TokenResponse {
  accessToken: string;
  expiresInMinutes: number;
  user: User;
}

export const authApi = {
  signup(payload: { email: string; password: string; nickname: string }) {
    return unwrap(api.post<ApiEnvelope<TokenResponse>>('/auth/signup', payload));
  },
  login(payload: { email: string; password: string }) {
    return unwrap(api.post<ApiEnvelope<TokenResponse>>('/auth/login', payload));
  },
  me() {
    return unwrap(api.get<ApiEnvelope<User>>('/auth/me'));
  },
};
