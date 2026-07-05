import { create } from 'zustand';
import { api } from '@/lib/api';

export const useAuthStore = create((set) => ({
  user: null,
  token: null,
  loading: true,
  error: null,

  init: () => {
    try {
      const token = localStorage.getItem('token');
      const userRaw = localStorage.getItem('user');

      if (token && userRaw) {
        set({ token, user: JSON.parse(userRaw), loading: false });
        return;
      }
    } catch {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }

    set({ loading: false });
  },

  login: async (credentials) => {
    set({ error: null });
    const res = await api.auth.login(credentials);
    const { user, token } = res.data;

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    set({ user, token });
    return user;
  },

  register: async (data) => {
    set({ error: null });
    const res = await api.auth.register(data);
    const { user, token } = res.data;

    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    set({ user, token });
    return user;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    set({ user: null, token: null });
  },

  setError: (error) => set({ error }),
}));
