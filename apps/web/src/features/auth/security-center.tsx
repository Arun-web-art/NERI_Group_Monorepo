"use client";

import { AlertTriangle, CheckCircle2, KeyRound, Loader2, LogOut, MonitorSmartphone, RefreshCw, Shield, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAuthSessions,
  useLogout,
  useMfaFactors,
  useMfaSetup,
  useMfaUnenroll,
  useMfaVerify,
  useRefreshSession,
  useRevokeSession,
} from "@/hooks/use-auth";
import { useAuthStore } from "@/store/auth-store";
import { formatDateTime } from "@/utils/format";

export function SecurityCenter() {
  const [mfaCode, setMfaCode] = useState("");
  const [pendingFactorId, setPendingFactorId] = useState<string | null>(null);
  const expiresAt = useAuthStore((state) => state.expiresAt);
  const sessions = useAuthSessions();
  const factors = useMfaFactors();
  const mfaSetup = useMfaSetup();
  const mfaVerify = useMfaVerify();
  const mfaUnenroll = useMfaUnenroll();
  const revokeSession = useRevokeSession();
  const refreshSession = useRefreshSession();
  const logout = useLogout();

  const verifiedFactors = factors.data?.filter((factor) => factor.status === "verified") ?? [];
  const sessionExpires = expiresAt ? new Date(expiresAt * 1000).toISOString() : null;

  return (
    <section className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-orange-300">Account Security Center</p>
          <h2 className="mt-2 text-3xl font-semibold text-white">Sessions, MFA, and device control</h2>
          <p className="mt-2 text-sm text-slate-400">Supabase Auth powers sessions while backend APIs validate subscriber access and device records.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="border-white/15 bg-white/5" onClick={() => refreshSession.mutate()} disabled={refreshSession.isPending}>
            {refreshSession.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
            Refresh Token
          </Button>
          <Button variant="outline" className="border-orange-300/30 bg-orange-500/10 text-orange-100" onClick={() => logout.mutate("global")}>
            <LogOut className="mr-2 h-4 w-4" />
            Logout All
          </Button>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="neri-glass rounded-lg p-5">
          <Shield className="h-6 w-6 text-emerald-300" />
          <h3 className="mt-4 text-xl font-semibold text-white">Session Health</h3>
          <p className="mt-2 text-sm text-slate-400">
            {sessionExpires ? `Access token refresh window expires ${formatDateTime(sessionExpires)}.` : "No active token expiry is currently mirrored."}
          </p>
        </div>
        <div className="neri-glass rounded-lg p-5">
          <KeyRound className="h-6 w-6 text-orange-300" />
          <h3 className="mt-4 text-xl font-semibold text-white">Multi-Factor Auth</h3>
          <p className="mt-2 text-sm text-slate-400">
            {verifiedFactors.length ? `${verifiedFactors.length} verified authenticator factor active.` : "No verified TOTP factor yet."}
          </p>
        </div>
        <div className="neri-glass rounded-lg p-5">
          <MonitorSmartphone className="h-6 w-6 text-blue-300" />
          <h3 className="mt-4 text-xl font-semibold text-white">Device Inventory</h3>
          <p className="mt-2 text-sm text-slate-400">{sessions.data?.length ?? 0} active session record(s) visible.</p>
        </div>
      </div>

      <div className="neri-glass rounded-lg p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-xl font-semibold text-white">TOTP MFA Setup</h3>
            <p className="mt-1 text-sm text-slate-400">Compatible with Google Authenticator, Authy, 1Password, and any TOTP app.</p>
          </div>
          <Button className="bg-orange-500 text-black hover:bg-orange-300" onClick={() => mfaSetup.mutate()} disabled={mfaSetup.isPending}>
            {mfaSetup.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Shield className="mr-2 h-4 w-4" />}
            Generate QR
          </Button>
        </div>

        {mfaSetup.data ? (
          <div className="mt-5 grid gap-5 md:grid-cols-[260px_1fr]">
            <div className="rounded-lg bg-white p-4">
              <img src={mfaSetup.data.qrCodeDataUrl} alt="TOTP QR code for authenticator setup" className="h-auto w-full" />
            </div>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-slate-400">Manual setup secret</p>
                <p className="mt-1 break-all font-mono text-sm text-white">{mfaSetup.data.secret}</p>
              </div>
              <Input value={mfaCode} onChange={(event) => setMfaCode(event.target.value)} inputMode="numeric" placeholder="Enter authenticator code" />
              <Button
                className="bg-orange-500 text-black hover:bg-orange-300"
                disabled={!mfaCode || mfaVerify.isPending}
                onClick={() => {
                  setPendingFactorId(mfaSetup.data.factorId);
                  mfaVerify.mutate({ factorId: mfaSetup.data.factorId, code: mfaCode });
                }}
              >
                {mfaVerify.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                Verify and Enable
              </Button>
              <div>
                <p className="text-sm text-slate-400">Recovery codes</p>
                <div className="mt-2 grid grid-cols-2 gap-2">
                  {mfaSetup.data.recoveryCodes.map((code) => (
                    <code key={code} className="rounded-md bg-white/5 px-2 py-1 text-xs text-slate-200">{code}</code>
                  ))}
                </div>
              </div>
              {mfaVerify.isError ? <p className="text-sm text-orange-200">Invalid or expired MFA code. Generate a fresh code in your authenticator app.</p> : null}
              {mfaVerify.isSuccess && pendingFactorId ? <p className="text-sm text-emerald-300">MFA factor verified and enabled.</p> : null}
            </div>
          </div>
        ) : null}

        <div className="mt-5 space-y-3">
          {factors.isLoading ? <Skeleton className="h-16 rounded-lg bg-white/10" /> : null}
          {factors.data?.map((factor) => (
            <div key={factor.id} className="flex flex-col justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-4 md:flex-row md:items-center">
              <div>
                <p className="font-medium text-white">{factor.friendlyName ?? "Authenticator factor"}</p>
                <p className="mt-1 text-sm text-slate-400">{factor.factorType} · {factor.status}</p>
              </div>
              <Button variant="outline" className="border-red-300/25 bg-red-500/10 text-red-100" onClick={() => mfaUnenroll.mutate(factor.id)}>
                <Trash2 className="mr-2 h-4 w-4" />
                Remove
              </Button>
            </div>
          ))}
        </div>
      </div>

      <div className="neri-glass rounded-lg p-5">
        <h3 className="text-xl font-semibold text-white">Active Devices</h3>
        <p className="mt-1 text-sm text-slate-400">Backend session records are used when available; otherwise the current Supabase session is shown.</p>
        <div className="mt-5 space-y-3">
          {sessions.isLoading ? <Skeleton className="h-20 rounded-lg bg-white/10" /> : null}
          {sessions.data?.map((session) => (
            <div key={session.id} className="flex flex-col justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-4 md:flex-row md:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-white">{session.device}</p>
                  {session.current ? <span className="rounded-md bg-emerald-400/10 px-2 py-1 text-xs text-emerald-200">Current</span> : null}
                </div>
                <p className="mt-1 text-sm text-slate-400">{session.browser ?? "Browser"} · {session.location ?? "Unknown location"}</p>
                <p className="mt-1 text-xs text-slate-500">Last seen {formatDateTime(session.lastSeenAt)}</p>
              </div>
              <Button
                variant="outline"
                className="border-orange-300/25 bg-orange-500/10 text-orange-100"
                disabled={session.current || revokeSession.isPending}
                onClick={() => revokeSession.mutate(session.id)}
              >
                {session.current ? <AlertTriangle className="mr-2 h-4 w-4" /> : <Trash2 className="mr-2 h-4 w-4" />}
                {session.current ? "Current Device" : "Revoke"}
              </Button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
