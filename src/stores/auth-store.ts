import { create } from "zustand";
import { persist } from "zustand/middleware";

import { authApi } from "../api";
import type { User } from "../types";

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  login: (email: string, password: string) => Promise<void>;
  loginWithTokens: (tokens: {
    token: string;
    refreshToken: string;
  }) => Promise<void>;
  initialize: () => Promise<void>;
  register: (data: {
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    nickname?: string;
  }) => Promise<void>;
  logout: () => void;
  fetchUser: () => Promise<void>;
  setUser: (user: User | null) => void;
}

function persistTokens(token: string, refreshToken: string): void {
  localStorage.setItem("access_token", token);
  localStorage.setItem("refresh_token", refreshToken);
}

function clearTokens(): void {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isLoading: true,
      isAuthenticated: false,

      initialize: async () => {
        const token = get().token ?? localStorage.getItem("access_token");
        if (!token) {
          set({ isLoading: false });
          return;
        }
        set({ token, isLoading: true });
        try {
          await get().fetchUser();
        } finally {
          set({ isLoading: false });
        }
      },

      login: async (email: string, password: string) => {
        set({ isLoading: true });
        try {
          const response = await authApi.login({ email, password });
          persistTokens(response.token, response.refreshToken);
          set({
            token: response.token,
            isAuthenticated: true,
            isLoading: false,
          });
          await get().fetchUser();
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      loginWithTokens: async (tokens) => {
        persistTokens(tokens.token, tokens.refreshToken);
        set({ token: tokens.token, isAuthenticated: true });
        await get().fetchUser();
      },

      register: async (data) => {
        set({ isLoading: true });
        try {
          await authApi.register(data);
          set({ isLoading: false });
        } catch (error) {
          set({ isLoading: false });
          throw error;
        }
      },

      logout: () => {
        void authApi.logout();
        clearTokens();
        set({
          user: null,
          token: null,
          isAuthenticated: false,
        });
      },

      fetchUser: async () => {
        try {
          const user = await authApi.getMe();
          set({ user, isAuthenticated: true });
        } catch {
          set({ user: null, isAuthenticated: false });
        }
      },

      setUser: (user) => {
        set({ user, isAuthenticated: Boolean(user) });
      },
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({ token: state.token }),
    },
  ),
);
