import { PasswordUpdateForm } from "@/features/auth/password-reset-form";

export default function UpdatePasswordPage() {
  return (
    <section className="neri-container grid min-h-[calc(100vh-220px)] place-items-center py-16">
      <div className="neri-glass w-full max-w-md rounded-lg p-6">
        <p className="text-xs uppercase tracking-[0.28em] text-orange-300">Secure Update</p>
        <h1 className="mt-4 text-3xl font-semibold text-white">Choose a new password</h1>
        <p className="mt-3 text-sm text-slate-400">This page completes the Supabase password recovery flow.</p>
        <div className="mt-6"><PasswordUpdateForm /></div>
      </div>
    </section>
  );
}
