"use client";

import { AuthErrorPanel } from "@/components/neri-os/auth-error-panel";

export default function LoginError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <AuthErrorPanel title="Authentication screen unavailable" error={error} reset={reset} />;
}
