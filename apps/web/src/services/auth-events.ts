import { postAnalyticsEvent } from "@neri/analytics";
import { env } from "@/services/env";

type AuthEventLevel = "info" | "warn" | "error";

export async function logAuthEvent(event: string, properties: Record<string, unknown> = {}, level: AuthEventLevel = "info") {
  if (env.authDebug) {
    console[level === "error" ? "error" : level === "warn" ? "warn" : "info"]("[auth]", event, properties);
  }

  try {
    await postAnalyticsEvent({
      apiBaseUrl: env.apiBaseUrl,
      event: `auth.${event}`,
      path: typeof window !== "undefined" ? window.location.pathname : undefined,
      properties: { level, ...properties },
    });
  } catch {
    // Observability must never block auth UX.
  }
}
