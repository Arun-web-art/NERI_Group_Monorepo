/**
 * NERI Dashboard — Shared Constants
 * Single source of truth for all string keys used across services.
 */

/** localStorage key for the Supabase JWT access token (synced from Supabase session) */
export const TOKEN_KEY = 'neri_dashboard_token' as const;

/** localStorage key used by the Supabase client internally */
export const SUPABASE_STORAGE_KEY = 'neri_supabase_auth' as const;

/** Zustand persistence key */
export const AUTH_STORE_KEY = 'neri-auth' as const;
