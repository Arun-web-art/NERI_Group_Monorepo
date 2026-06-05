"use client";

import Link from "next/link";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AuthErrorPanel({ title, error, reset }: { title: string; error: Error & { digest?: string }; reset?: () => void }) {
  return (
    <section className="neri-container grid min-h-[calc(100vh-220px)] place-items-center py-16">
      <div className="neri-glass max-w-lg rounded-lg p-6 text-center">
        <AlertTriangle className="mx-auto h-10 w-10 text-orange-300" />
        <h1 className="mt-4 text-3xl font-semibold text-white">{title}</h1>
        <p className="mt-3 text-sm text-slate-400">
          {error.message || "The secure auth surface hit an unexpected state. Try again or return to login."}
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          {reset ? (
            <Button className="bg-orange-500 text-black hover:bg-orange-300" onClick={reset}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Retry
            </Button>
          ) : null}
          <Button asChild variant="outline" className="border-white/15 bg-white/5">
            <Link href="/login">Back to Login</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
