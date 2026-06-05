"use client";

import { AuthErrorPanel } from "@/components/neri-os/auth-error-panel";

export default function AuthRouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <AuthErrorPanel title="Secure auth callback failed" error={error} reset={reset} />;
}
