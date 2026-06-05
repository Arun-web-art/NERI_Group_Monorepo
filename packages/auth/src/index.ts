import type { AuthUser } from "@neri/types";

type SupabaseLikeUser = {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
  app_metadata?: Record<string, unknown>;
  email_confirmed_at?: string | null;
};

export function mapSupabaseUser(user: SupabaseLikeUser, fallbackRole: AuthUser["role"] = "subscriber"): AuthUser {
  const role = user.app_metadata?.role;
  return {
    id: user.id,
    email: user.email ?? "",
    name:
      typeof user.user_metadata?.full_name === "string"
        ? user.user_metadata.full_name
        : typeof user.user_metadata?.name === "string"
          ? user.user_metadata.name
          : undefined,
    avatarUrl: typeof user.user_metadata?.avatar_url === "string" ? user.user_metadata.avatar_url : undefined,
    emailVerified: Boolean(user.email_confirmed_at),
    role: role === "admin" || role === "analyst" || role === "subscriber" ? role : fallbackRole
  };
}

export function isSubscriberRole(role: unknown) {
  return role === "subscriber" || role === "admin" || role === "analyst";
}
