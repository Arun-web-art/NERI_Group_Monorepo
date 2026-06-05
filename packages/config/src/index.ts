export type PublicRuntimeEnv = {
  apiBaseUrl: string;
  appUrl?: string;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  turnstileSiteKey?: string;
  authDebug?: boolean;
};

export function stripTrailingSlash(value: string) {
  return value.replace(/\/+$/, "");
}

export function normalizeApiBaseUrl(value: string | undefined, fallback = "http://localhost:4000") {
  return stripTrailingSlash(value || fallback);
}

export function isConfigured(value: string | undefined) {
  return Boolean(value && !value.includes("YOUR_") && !value.includes("your-") && !value.includes("placeholder"));
}
