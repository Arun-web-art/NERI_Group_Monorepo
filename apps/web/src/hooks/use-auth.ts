"use client";

import { mapSupabaseUser } from "@neri/auth";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  getAuthSessions,
  getMfaFactors,
  getSubscriptionStatus,
  login,
  logout,
  refreshSupabaseSession,
  revokeAuthSession,
  sendMagicLink,
  sendOtp,
  sendPasswordReset,
  setupMfa,
  signInWithOAuth,
  signUpWithPassword,
  unenrollMfa,
  updatePassword,
  verifyMfa,
  verifyOtp,
} from "@/services/auth-service";
import { logAuthEvent } from "@/services/auth-events";
import { getSupabaseBrowserClient } from "@/services/supabase-browser";
import { useAuthStore } from "@/store/auth-store";

export function useAuthBootstrap() {
  const setSession = useAuthStore((state) => state.setSession);
  const setAuthReady = useAuthStore((state) => state.setAuthReady);
  const clear = useAuthStore((state) => state.logout);

  useEffect(() => {
    let mounted = true;

    try {
      const supabase = getSupabaseBrowserClient();

      supabase.auth.getSession().then((result: { data: { session: any } }) => {
        if (!mounted) return;
        const data = result.data;
        if (data.session?.user) {
          setSession({
            accessToken: data.session.access_token,
            refreshToken: data.session.refresh_token,
            expiresAt: data.session.expires_at ?? null,
            user: mapSupabaseUser(data.session.user),
          });
        } else {
          clear();
        }
        setAuthReady(true);
      });

      const { data: listener } = supabase.auth.onAuthStateChange((_event: string, session: any) => {
        if (session?.user) {
          setSession({
            accessToken: session.access_token,
            refreshToken: session.refresh_token,
            expiresAt: session.expires_at ?? null,
            user: mapSupabaseUser(session.user),
          });
        } else {
          clear();
        }
        setAuthReady(true);
      });

      return () => {
        mounted = false;
        listener.subscription.unsubscribe();
      };
    } catch {
      setAuthReady(true);
      return () => {
        mounted = false;
      };
    }
  }, [clear, setAuthReady, setSession]);
}

export function useSessionExpiryMonitor() {
  const expiresAt = useAuthStore((state) => state.expiresAt);
  const setSession = useAuthStore((state) => state.setSession);
  const clear = useAuthStore((state) => state.logout);

  useEffect(() => {
    if (!expiresAt) return;

    const refreshAt = Math.max(5_000, expiresAt * 1000 - Date.now() - 90_000);
    const timer = window.setTimeout(async () => {
      try {
        const session = await refreshSupabaseSession();
        if (session?.user) {
          setSession({
            accessToken: session.access_token,
            refreshToken: session.refresh_token,
            expiresAt: session.expires_at ?? null,
            user: mapSupabaseUser(session.user),
          });
          await logAuthEvent("scheduled_refresh_success");
        }
      } catch (error) {
        clear();
        await logAuthEvent("scheduled_refresh_failed", { reason: error instanceof Error ? error.message : "unknown" }, "warn");
      }
    }, refreshAt);

    return () => window.clearTimeout(timer);
  }, [clear, expiresAt, setSession]);
}

export function useLogin() {
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: login,
    onSuccess: (session) => {
      setSession({ accessToken: session.accessToken, refreshToken: session.refreshToken ?? null, user: session.user });
    },
  });
}

export function useSignUp() {
  return useMutation({ mutationFn: signUpWithPassword });
}

export function useOAuthLogin() {
  return useMutation({ mutationFn: ({ provider, turnstileToken }: { provider: "google" | "apple"; turnstileToken?: string }) => signInWithOAuth(provider, turnstileToken) });
}

export function useSendOtp() {
  return useMutation({ mutationFn: sendOtp });
}

export function useVerifyOtp() {
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: verifyOtp,
    onSuccess: (session) => {
      setSession({ accessToken: session.accessToken, refreshToken: session.refreshToken ?? null, user: session.user });
    },
  });
}

export function useMagicLink() {
  return useMutation({ mutationFn: sendMagicLink });
}

export function usePasswordReset() {
  return useMutation({ mutationFn: sendPasswordReset });
}

export function usePasswordUpdate() {
  return useMutation({ mutationFn: updatePassword });
}

export function useLogout() {
  const router = useRouter();
  const clear = useAuthStore((state) => state.logout);

  return useMutation({
    mutationFn: logout,
    onSuccess: () => {
      clear();
      router.push("/login");
    },
  });
}

export function useRefreshSession() {
  const setSession = useAuthStore((state) => state.setSession);

  return useMutation({
    mutationFn: refreshSupabaseSession,
    onSuccess: (session) => {
      if (session?.user) {
        setSession({
          accessToken: session.access_token,
          refreshToken: session.refresh_token,
          expiresAt: session.expires_at ?? null,
          user: mapSupabaseUser(session.user),
        });
      }
    },
  });
}

export function useSubscriptionStatus() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const setSubscription = useAuthStore((state) => state.setSubscription);

  const query = useQuery({
    queryKey: ["subscription", "status"],
    queryFn: getSubscriptionStatus,
    enabled: Boolean(accessToken),
    staleTime: 60_000,
    retry: 1,
  });

  useEffect(() => {
    if (query.data) {
      setSubscription(query.data);
    }
  }, [query.data, setSubscription]);

  return query;
}

export function useAuthSessions() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const setSessions = useAuthStore((state) => state.setSessions);

  const query = useQuery({
    queryKey: ["auth", "sessions"],
    queryFn: getAuthSessions,
    enabled: Boolean(accessToken),
    staleTime: 30_000,
    retry: 1,
  });

  useEffect(() => {
    if (query.data) {
      setSessions(query.data);
    }
  }, [query.data, setSessions]);

  return query;
}

export function useRevokeSession() {
  return useMutation({ mutationFn: revokeAuthSession });
}

export function useMfaFactors() {
  const accessToken = useAuthStore((state) => state.accessToken);
  const setMfaFactors = useAuthStore((state) => state.setMfaFactors);

  const query = useQuery({
    queryKey: ["auth", "mfa", "factors"],
    queryFn: getMfaFactors,
    enabled: Boolean(accessToken),
    staleTime: 30_000,
    retry: 1,
  });

  useEffect(() => {
    if (query.data) {
      setMfaFactors(query.data);
    }
  }, [query.data, setMfaFactors]);

  return query;
}

export function useMfaSetup() {
  return useMutation({ mutationFn: setupMfa });
}

export function useMfaVerify() {
  return useMutation({ mutationFn: verifyMfa });
}

export function useMfaUnenroll() {
  return useMutation({ mutationFn: unenrollMfa });
}
