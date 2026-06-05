import { PostHog } from "posthog-node";

let client: PostHog | null = null;

export function getPostHog(): PostHog | null {
  if (!process.env.POSTHOG_API_KEY) return null;
  if (!client) {
    client = new PostHog(process.env.POSTHOG_API_KEY, {
      host: process.env.POSTHOG_HOST ?? "https://us.i.posthog.com",
      flushAt: 1,
      flushInterval: 0,
    });
  }
  return client;
}

export async function capture(event: string, distinctId: string, properties?: Record<string, unknown>) {
  const ph = getPostHog();
  if (!ph) return;
  await ph.capture({ event, distinctId, properties });
}
