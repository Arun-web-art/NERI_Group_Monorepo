import Link from "next/link";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function VerifyEmailPage() {
  return (
    <section className="neri-container grid min-h-[calc(100vh-220px)] place-items-center py-16">
      <div className="neri-glass max-w-lg rounded-lg p-6 text-center">
        <MailCheck className="mx-auto h-10 w-10 text-orange-300" />
        <p className="mt-4 text-xs uppercase tracking-[0.28em] text-orange-300">Email Verification</p>
        <h1 className="mt-3 text-3xl font-semibold text-white">Check your inbox</h1>
        <p className="mt-3 text-sm leading-6 text-slate-400">
          Supabase Auth sends the verification email through the configured email provider. Once verified, return to login or continue through the secure callback link.
        </p>
        <Button asChild className="mt-6 bg-orange-500 text-black hover:bg-orange-300">
          <Link href="/login">Return to Login</Link>
        </Button>
      </div>
    </section>
  );
}
