import { create } from 'zustand';
import type { User } from '../types/forum';

interface AuthState {
  token: string | null;
  user: User | null;
  setAuth: (token: string, user: User) => void;
  logout: () => void;
}

const storedUser = localStorage.getItem('forum_user');

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('forum_token'),
  user: storedUser ? JSON.parse(storedUser) : null,

  setAuth: (token, user) => {
    localStorage.setItem('forum_token', token);
    localStorage.setItem('forum_user', JSON.stringify(user));
    set({ token, user });
  },

  logout: () => {
    localStorage.removeItem('forum_token');
    localStorage.removeItem('forum_user');
    set({ token: null, user: null });
  },
}));