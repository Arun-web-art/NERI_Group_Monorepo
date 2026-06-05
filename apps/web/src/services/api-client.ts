import axios, { AxiosError } from "axios";
import { mapSupabaseUser } from "@neri/auth";
import { env } from "@/services/env";
import { useAuthStore } from "@/store/auth-store";
import { logAuthEvent } from "@/services/auth-events";
import { getSupabaseBrowserClient } from "@/services/supabase-browser";

export const apiClient = axios.create({
  baseURL: env.apiBaseUrl,
  timeout: 12000,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(async (config) => {
  const auth = useAuthStore.getState();
  let token = auth.accessToken;

  if (auth.expiresAt && auth.expiresAt * 1000 - Date.now() < 60_000) {
    try {
      const supabase = getSupabaseBrowserClient();
      const { data, error } = await supabase.auth.refreshSession();
      if (error) throw error;
      if (data.session) {
        token = data.session.access_token;
        useAuthStore.getState().setSession({
          accessToken: data.session.access_token,
          refreshToken: data.session.refresh_token,
          expiresAt: data.session.expires_at ?? null,
          user: data.session.user ? mapSupabaseUser(data.session.user) : auth.user,
        });
      }
    } catch (error) {
      await logAuthEvent("pre_request_refresh_failed", { reason: error instanceof Error ? error.message : "unknown" }, "warn");
    }
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error instanceof AxiosError && error.response?.status === 401) {
      useAuthStore.getState().logout();
      await logAuthEvent("session_invalidated", { url: error.config?.url }, "warn");
    }

    return Promise.reject(error);
  },
);

export function getApiMessage(error: unknown) {
  if (error instanceof AxiosError) {
    return error.response?.data?.message ?? error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return "The intelligence feed is temporarily unavailable.";
}
