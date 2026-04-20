import { create } from 'zustand';
import { authStorage } from '@/lib/auth-storage';

export interface User {
  id: number;
  email: string;
  nickname: string;
}

interface AuthState {
  user: User | null;
  token: string | null;
  setAuth: (token: string, user: User) => void;
  setUser: (user: User | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  token: authStorage.get(),
  setAuth: (token, user) => {
    authStorage.set(token);
    set({ token, user });
  },
  setUser: (user) => set({ user }),
  logout: () => {
    authStorage.clear();
    set({ token: null, user: null });
  },
}));
