import { PasswordResetForm } from "@/features/auth/password-reset-form";

export default function ResetPasswordPage() {
  return (
    <section className="neri-container grid min-h-[calc(100vh-220px)] place-items-center py-16">
      <div className="neri-glass w-full max-w-md rounded-lg p-6">
        <p className="text-xs uppercase tracking-[0.28em] text-orange-300">Password Recovery</p>
        <h1 className="mt-4 text-3xl font-semibold text-white">Reset subscriber access</h1>
        <p className="mt-3 text-sm text-slate-400">A secure Supabase reset link will be emailed after Turnstile verification.</p>
        <div className="mt-6"><PasswordResetForm /></div>
      </div>
    </section>
  );
}
