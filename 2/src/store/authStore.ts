import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, LeaveBalance } from '../../shared/types';

interface AuthState {
  token: string | null;
  user: User | null;
  balance: LeaveBalance | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  setBalance: (balance: LeaveBalance) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      balance: null,
      login: (token: string, user: User) => set({ token, user }),
      logout: () => set({ token: null, user: null, balance: null }),
      setBalance: (balance: LeaveBalance) => set({ balance }),
    }),
    {
      name: 'auth-storage',
    }
  )
);
