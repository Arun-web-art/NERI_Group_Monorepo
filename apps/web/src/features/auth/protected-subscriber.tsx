"use client";

import Link from "next/link";
import { ShieldAlert, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TodayCardPanel } from "@/features/cards/card-table";
import { ProofDashboard } from "@/features/proof/proof-dashboard";
import { SecurityCenter } from "@/features/auth/security-center";
import { useSubscriptionStatus } from "@/hooks/use-auth";
import { useAuthStore } from "@/store/auth-store";

export function ProtectedSubscriberArea() {
  const user = useAuthStore((state) => state.user);
  const token = useAuthStore((state) => state.accessToken);
  const subscription = useSubscriptionStatus();

  if (!token || !user) {
    return (
      <div className="neri-glass rounded-lg p-8 text-center">
        <ShieldAlert className="mx-auto h-10 w-10 text-orange-300" />
        <h2 className="mt-4 text-2xl font-semibold text-white">Subscriber authentication required</h2>
        <p className="mt-2 text-slate-400">Login with a valid Supabase session to access gated intelligence.</p>
        <Button asChild className="mt-6 bg-orange-500 text-black hover:bg-orange-300"><Link href="/login">Login</Link></Button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="neri-glass rounded-lg p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-orange-300">Subscriber Command Center</p>
            <h1 className="mt-3 text-3xl font-semibold text-white">Welcome back{user.name ? `, ${user.name}` : ""}</h1>
            <p className="mt-2 text-slate-400">{user.email}</p>
          </div>
          <div className="metric-chip rounded-md px-4 py-3 text-sm text-slate-200">
            <ShieldCheck className="mr-2 inline h-4 w-4 text-emerald-300" />
            {subscription.data?.active ? "Premium active" : "Session active"}
          </div>
        </div>
      </div>
      <SecurityCenter />
      <TodayCardPanel />
      <ProofDashboard preview />
    </div>
  );
}
