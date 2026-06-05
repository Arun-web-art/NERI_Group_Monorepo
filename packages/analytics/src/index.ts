export type AnalyticsLevel = "info" | "warn" | "error";

export async function postAnalyticsEvent({
  apiBaseUrl,
  event,
  path,
  properties,
}: {
  apiBaseUrl: string;
  event: string;
  path?: string;
  properties?: Record<string, unknown>;
}) {
  await fetch(`${apiBaseUrl.replace(/\/+$/, "")}/api/analytics`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event, path, properties })
  });
}
