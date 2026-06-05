"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Apple, KeyRound, Loader2, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Turnstile } from "@/components/neri-os/turnstile";
import { useLogin, useMagicLink, useOAuthLogin, useSendOtp, useSignUp, useVerifyOtp } from "@/hooks/use-auth";

const passwordSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

const signupSchema = passwordSchema.extend({
  name: z.string().min(2).max(80),
});

const otpSchema = z.object({
  email: z.string().email(),
  token: z.string().min(6).max(8).optional(),
});

export function LoginForm() {
  const router = useRouter();
  const [turnstileToken, setTurnstileToken] = useState("");
  const [otpSentAt, setOtpSentAt] = useState<number | null>(null);
  const [resendIn, setResendIn] = useState(0);

  const loginMutation = useLogin();
  const signupMutation = useSignUp();
  const oauthMutation = useOAuthLogin();
  const otpSendMutation = useSendOtp();
  const otpVerifyMutation = useVerifyOtp();
  const magicLinkMutation = useMagicLink();

  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { email: "", password: "" },
  });
  const signupForm = useForm<z.infer<typeof signupSchema>>({
    resolver: zodResolver(signupSchema),
    defaultValues: { name: "", email: "", password: "" },
  });
  const otpForm = useForm<z.infer<typeof otpSchema>>({
    resolver: zodResolver(otpSchema),
    defaultValues: { email: "", token: "" },
  });

  useEffect(() => {
    if (!otpSentAt) return;
    const interval = window.setInterval(() => {
      setResendIn(Math.max(0, 45 - Math.floor((Date.now() - otpSentAt) / 1000)));
    }, 1000);

    return () => window.clearInterval(interval);
  }, [otpSentAt]);

  const onLoginSuccess = () => router.push("/subscriber");
  const busy = loginMutation.isPending || signupMutation.isPending || oauthMutation.isPending || otpSendMutation.isPending || otpVerifyMutation.isPending;

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <Button
          type="button"
          variant="outline"
          className="border-white/15 bg-white/5 hover:bg-white/10"
          disabled={busy}
          onClick={() => oauthMutation.mutate({ provider: "google", turnstileToken })}
        >
          <ShieldCheck className="mr-2 h-4 w-4" />
          Google
        </Button>
        <Button
          type="button"
          variant="outline"
          className="border-white/15 bg-white/5 hover:bg-white/10"
          disabled={busy}
          onClick={() => oauthMutation.mutate({ provider: "apple", turnstileToken })}
        >
          <Apple className="mr-2 h-4 w-4" />
          Apple
        </Button>
      </div>

      <Turnstile onToken={setTurnstileToken} />

      <Tabs defaultValue="password" className="w-full">
        <TabsList className="grid w-full grid-cols-3 bg-white/5">
          <TabsTrigger value="password">Password</TabsTrigger>
          <TabsTrigger value="otp">OTP</TabsTrigger>
          <TabsTrigger value="signup">Sign Up</TabsTrigger>
        </TabsList>

        <TabsContent value="password" className="mt-5">
          <Form {...passwordForm}>
            <form
              className="space-y-4"
              onSubmit={passwordForm.handleSubmit((values) =>
                loginMutation.mutate(
                  { ...values, turnstileToken },
                  {
                    onSuccess: onLoginSuccess,
                  },
                ),
              )}
            >
              <FormField control={passwordForm.control} name="email" render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl><Input type="email" placeholder="subscriber@nerigroup.com" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={passwordForm.control} name="password" render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl><Input type="password" placeholder="Enter secure password" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <Button type="submit" className="w-full bg-orange-500 text-black hover:bg-orange-300" disabled={busy}>
                {loginMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <LockKeyhole className="mr-2 h-4 w-4" />}
                Enter Subscriber Area
              </Button>
              <div className="flex items-center justify-between text-xs text-slate-400">
                <Link href="/reset-password" className="hover:text-white">Reset password</Link>
                <button
                  type="button"
                  className="hover:text-white"
                  onClick={() => {
                    const email = passwordForm.getValues("email");
                    if (email) magicLinkMutation.mutate({ email, turnstileToken });
                  }}
                >
                  Send magic link
                </button>
              </div>
            </form>
          </Form>
        </TabsContent>

        <TabsContent value="otp" className="mt-5">
          <Form {...otpForm}>
            <form
              className="space-y-4"
              onSubmit={otpForm.handleSubmit((values) => {
                if (values.token) {
                  otpVerifyMutation.mutate(
                    { email: values.email, token: values.token },
                    {
                      onSuccess: onLoginSuccess,
                    },
                  );
                  return;
                }

                otpSendMutation.mutate(
                  { email: values.email, turnstileToken },
                  {
                    onSuccess: () => {
                      setOtpSentAt(Date.now());
                      setResendIn(45);
                    },
                  },
                );
              })}
            >
              <FormField control={otpForm.control} name="email" render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl><Input type="email" placeholder="subscriber@nerigroup.com" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={otpForm.control} name="token" render={({ field }) => (
                <FormItem>
                  <FormLabel>Verification code</FormLabel>
                  <FormControl><Input inputMode="numeric" placeholder="6-digit code" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <Button type="submit" className="w-full bg-orange-500 text-black hover:bg-orange-300" disabled={busy}>
                {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <KeyRound className="mr-2 h-4 w-4" />}
                {otpForm.watch("token") ? "Verify OTP" : resendIn > 0 ? `Resend in ${resendIn}s` : "Send OTP"}
              </Button>
              {otpSentAt ? <p className="text-xs text-emerald-300">OTP sent. Codes expire shortly for your security.</p> : null}
            </form>
          </Form>
        </TabsContent>

        <TabsContent value="signup" className="mt-5">
          <Form {...signupForm}>
            <form
              className="space-y-4"
              onSubmit={signupForm.handleSubmit((values) => signupMutation.mutate({ ...values, turnstileToken }))}
            >
              <FormField control={signupForm.control} name="name" render={({ field }) => (
                <FormItem>
                  <FormLabel>Name</FormLabel>
                  <FormControl><Input placeholder="Your name" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={signupForm.control} name="email" render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl><Input type="email" placeholder="you@company.com" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={signupForm.control} name="password" render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl><Input type="password" placeholder="Minimum 8 characters" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <Button type="submit" className="w-full bg-orange-500 text-black hover:bg-orange-300" disabled={busy}>
                {signupMutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2 h-4 w-4" />}
                Create Verified Account
              </Button>
              {signupMutation.isSuccess ? (
                <p className="text-xs text-emerald-300">
                  Check your email to verify this account. <Link href="/verify-email" className="underline">Verification help</Link>
                </p>
              ) : null}
            </form>
          </Form>
        </TabsContent>
      </Tabs>

      {loginMutation.isError || signupMutation.isError || oauthMutation.isError || otpSendMutation.isError || otpVerifyMutation.isError ? (
        <p className="text-sm text-orange-200">Authentication failed. Check the credentials, code, Turnstile challenge, or Supabase provider settings.</p>
      ) : null}
      {magicLinkMutation.isSuccess ? <p className="text-xs text-emerald-300">Magic link sent to the password email field.</p> : null}
    </div>
  );
}
