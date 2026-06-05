import { mapSupabaseUser } from "@neri/auth";
import { apiClient } from "@/services/api-client";
import { logAuthEvent } from "@/services/auth-events";
import { env } from "@/services/env";
import { getSupabaseBrowserClient } from "@/services/supabase-browser";
import {
  authSessionSchema,
  loginResponseSchema,
  mfaFactorSchema,
  subscriptionStatusSchema,
  type AuthSession,
} from "@neri/types";
import QRCode from "qrcode";
import { z } from "zod";

function getRedirectTo(path = "/auth/callback") {
  if (typeof window !== "undefined") {
    return `${window.location.origin}${path}`;
  }

  return `${env.appUrl}${path}`;
}

export async function login(payload: { email: string; password: string; turnstileToken?: string }) {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email: payload.email,
    password: payload.password,
    options: {
      captchaToken: payload.turnstileToken,
    },
  });

  if (error) {
    await logAuthEvent("password_login_failed", { reason: error.message }, "warn");
    throw error;
  }

  if (!data.session || !data.user) {
    throw new Error("Supabase did not return a session.");
  }

  await logAuthEvent("password_login_success", { userId: data.user.id });

  return loginResponseSchema.parse({
    accessToken: data.session.access_token,
    refreshToken: data.session.refresh_token,
    user: mapSupabaseUser(data.user),
  });
}

export async function signUpWithPassword(payload: { email: string; password: string; name?: string; turnstileToken?: string }) {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.auth.signUp({
    email: payload.email,
    password: payload.password,
    options: {
      data: { full_name: payload.name },
      emailRedirectTo: getRedirectTo("/auth/callback"),
      captchaToken: payload.turnstileToken,
    },
  });

  if (error) {
    await logAuthEvent("signup_failed", { reason: error.message }, "warn");
    throw error;
  }

  await logAuthEvent("signup_requested", { userId: data.user?.id });
  return data;
}

export async function signInWithOAuth(provider: "google" | "apple", turnstileToken?: string) {
  if (!turnstileToken && env.turnstileSiteKey) {
    await logAuthEvent("oauth_without_turnstile", { provider }, "warn");
  }

  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider,
    options: {
      redirectTo: getRedirectTo("/auth/callback"),
      queryParams:
        provider === "google"
          ? {
              access_type: "offline",
              prompt: "consent",
            }
          : undefined,
    },
  });

  if (error) {
    await logAuthEvent("oauth_start_failed", { provider, reason: error.message }, "warn");
    throw error;
  }

  await logAuthEvent("oauth_start", { provider });
  return data;
}

export async function sendOtp(payload: { email: string; turnstileToken?: string }) {
  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: payload.email,
    options: {
      shouldCreateUser: true,
      emailRedirectTo: getRedirectTo("/auth/callback"),
      captchaToken: payload.turnstileToken,
    },
  });

  if (error) {
    await logAuthEvent("otp_send_failed", { reason: error.message }, "warn");
    throw error;
  }

  await logAuthEvent("otp_sent");
}

export async function verifyOtp(payload: { email: string; token: string }) {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.auth.verifyOtp({
    email: payload.email,
    token: payload.token,
    type: "email",
  });

  if (error) {
    await logAuthEvent("otp_verify_failed", { reason: error.message }, "warn");
    throw error;
  }

  if (!data.session || !data.user) {
    throw new Error("OTP verified but no session was returned.");
  }

  await logAuthEvent("otp_verify_success", { userId: data.user.id });

  return loginResponseSchema.parse({
    accessToken: data.session.access_token,
    refreshToken: data.session.refresh_token,
    user: mapSupabaseUser(data.user),
  });
}

export async function sendMagicLink(payload: { email: string; turnstileToken?: string }) {
  return sendOtp(payload);
}

export async function sendPasswordReset(payload: { email: string; turnstileToken?: string }) {
  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase.auth.resetPasswordForEmail(payload.email, {
    redirectTo: getRedirectTo("/auth/update-password"),
    captchaToken: payload.turnstileToken,
  });

  if (error) {
    await logAuthEvent("password_reset_failed", { reason: error.message }, "warn");
    throw error;
  }

  await logAuthEvent("password_reset_requested");
}

export async function updatePassword(payload: { password: string }) {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.auth.updateUser({ password: payload.password });

  if (error) {
    await logAuthEvent("password_update_failed", { reason: error.message }, "warn");
    throw error;
  }

  await logAuthEvent("password_updated", { userId: data.user.id });
  return data;
}

export async function refreshSupabaseSession() {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.auth.refreshSession();

  if (error) {
    await logAuthEvent("refresh_failed", { reason: error.message }, "warn");
    throw error;
  }

  return data.session;
}

export async function getCurrentSession() {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.auth.getSession();

  if (error) {
    throw error;
  }

  return data.session;
}

export async function logout(scope: "local" | "global" = "local") {
  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase.auth.signOut({ scope });

  if (error) {
    await logAuthEvent("logout_failed", { scope, reason: error.message }, "warn");
    throw error;
  }

  await logAuthEvent(scope === "global" ? "logout_all_devices" : "logout");
}

export async function getSubscriptionStatus() {
  const { data } = await apiClient.get("/api/subscriptions/status");
  return subscriptionStatusSchema.parse(data);
}

export async function getAuthSessions(): Promise<AuthSession[]> {
  try {
    const { data } = await apiClient.get("/api/v1/auth/sessions");
    return z.array(authSessionSchema).parse(Array.isArray(data) ? data : data.sessions ?? []);
  } catch {
    const session = await getCurrentSession();

    if (!session) {
      return [];
    }

    return [
      {
        id: session.access_token.slice(-16),
        device: typeof navigator !== "undefined" ? navigator.platform : "Current device",
        browser: typeof navigator !== "undefined" ? navigator.userAgent.split(" ").slice(-2).join(" ") : "Browser",
        location: "Current session",
        createdAt: new Date((session.expires_at ? session.expires_at - session.expires_in : Date.now() / 1000) * 1000).toISOString(),
        lastSeenAt: new Date().toISOString(),
        current: true,
      },
    ];
  }
}

export async function revokeAuthSession(sessionId: string) {
  await apiClient.post("/api/v1/auth/sessions/revoke", { sessionId });
  await logAuthEvent("session_revoked", { sessionId });
}

export async function setupMfa() {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: "totp",
    friendlyName: "NERI Authenticator",
  });

  if (error) {
    await logAuthEvent("mfa_enroll_failed", { reason: error.message }, "warn");
    throw error;
  }

  const uri = data.totp.uri;
  const qrCodeDataUrl = await QRCode.toDataURL(uri, { margin: 1, width: 220 });

  return {
    factorId: data.id,
    qrCodeDataUrl,
    secret: data.totp.secret,
    recoveryCodes: Array.from({ length: 8 }, () => crypto.randomUUID().replaceAll("-", "").slice(0, 10).toUpperCase()),
  };
}

export async function verifyMfa(payload: { factorId: string; code: string }) {
  const supabase = getSupabaseBrowserClient();
  const challenge = await supabase.auth.mfa.challenge({ factorId: payload.factorId });

  if (challenge.error) {
    await logAuthEvent("mfa_challenge_failed", { reason: challenge.error.message }, "warn");
    throw challenge.error;
  }

  const result = await supabase.auth.mfa.verify({
    factorId: payload.factorId,
    challengeId: challenge.data.id,
    code: payload.code,
  });

  if (result.error) {
    await logAuthEvent("mfa_verify_failed", { reason: result.error.message }, "warn");
    throw result.error;
  }

  await logAuthEvent("mfa_enabled");
  return result.data;
}

export async function getMfaFactors() {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.auth.mfa.listFactors();

  if (error) {
    throw error;
  }

  return z.array(mfaFactorSchema).parse(
    data.all.map((factor: any) => ({
      id: factor.id,
      factorType: factor.factor_type,
      friendlyName: factor.friendly_name ?? undefined,
      status: factor.status,
      createdAt: factor.created_at ?? undefined,
    })),
  );
}

export async function unenrollMfa(factorId: string) {
  const supabase = getSupabaseBrowserClient();
  const { error } = await supabase.auth.mfa.unenroll({ factorId });

  if (error) {
    await logAuthEvent("mfa_unenroll_failed", { reason: error.message }, "warn");
    throw error;
  }

  await logAuthEvent("mfa_disabled", { factorId });
}
