"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthSession, AuthUser, MfaFactor, SubscriptionStatus } from "@neri/types";

type AuthState = {
  accessToken: string | null;
  refreshToken: string | null;
  expiresAt: number | null;
  user: AuthUser | null;
  subscription: SubscriptionStatus | null;
  sessions: AuthSession[];
  mfaFactors: MfaFactor[];
  authReady: boolean;
  setSession: (payload: { accessToken: string | null; refreshToken?: string | null; expiresAt?: number | null; user: AuthUser | null }) => void;
  setSubscription: (subscription: SubscriptionStatus) => void;
  setSessions: (sessions: AuthSession[]) => void;
  setMfaFactors: (factors: MfaFactor[]) => void;
  setAuthReady: (authReady: boolean) => void;
  logout: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      expiresAt: null,
      user: null,
      subscription: null,
      sessions: [],
      mfaFactors: [],
      authReady: false,
      setSession: ({ accessToken, refreshToken = null, expiresAt = null, user }) =>
        set({ accessToken, refreshToken, expiresAt, user }),
      setSubscription: (subscription) => set({ subscription }),
      setSessions: (sessions) => set({ sessions }),
      setMfaFactors: (mfaFactors) => set({ mfaFactors }),
      setAuthReady: (authReady) => set({ authReady }),
      logout: () =>
        set({
          accessToken: null,
          refreshToken: null,
          expiresAt: null,
          user: null,
          subscription: null,
          sessions: [],
          mfaFactors: [],
        }),
    }),
    { name: "neri-auth" },
  ),
);
