"use client";

import { AuthErrorPanel } from "@/components/neri-os/auth-error-panel";

export default function SubscriberError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <AuthErrorPanel title="Subscriber security check failed" error={error} reset={reset} />;
}
