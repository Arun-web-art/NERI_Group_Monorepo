"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Mail } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Turnstile } from "@/components/neri-os/turnstile";
import { usePasswordReset, usePasswordUpdate } from "@/hooks/use-auth";

const resetSchema = z.object({ email: z.string().email() });
const updateSchema = z.object({ password: z.string().min(8), confirm: z.string().min(8) }).refine((value) => value.password === value.confirm, {
  message: "Passwords must match.",
  path: ["confirm"],
});

export function PasswordResetForm() {
  const [turnstileToken, setTurnstileToken] = useState("");
  const mutation = usePasswordReset();
  const form = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
    defaultValues: { email: "" },
  });

  return (
    <Form {...form}>
      <form className="space-y-4" onSubmit={form.handleSubmit((values) => mutation.mutate({ ...values, turnstileToken }))}>
        <FormField control={form.control} name="email" render={({ field }) => (
          <FormItem>
            <FormLabel>Email</FormLabel>
            <FormControl><Input type="email" placeholder="subscriber@nerigroup.com" {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <Turnstile onToken={setTurnstileToken} />
        <Button className="w-full bg-orange-500 text-black hover:bg-orange-300" disabled={mutation.isPending}>
          {mutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Mail className="mr-2 h-4 w-4" />}
          Send Reset Link
        </Button>
        {mutation.isSuccess ? <p className="text-sm text-emerald-300">Password reset email sent.</p> : null}
        {mutation.isError ? <p className="text-sm text-orange-200">Unable to send reset email. Check Turnstile and Supabase settings.</p> : null}
      </form>
    </Form>
  );
}

export function PasswordUpdateForm() {
  const mutation = usePasswordUpdate();
  const form = useForm<z.infer<typeof updateSchema>>({
    resolver: zodResolver(updateSchema),
    defaultValues: { password: "", confirm: "" },
  });

  return (
    <Form {...form}>
      <form className="space-y-4" onSubmit={form.handleSubmit((values) => mutation.mutate({ password: values.password }))}>
        <FormField control={form.control} name="password" render={({ field }) => (
          <FormItem>
            <FormLabel>New password</FormLabel>
            <FormControl><Input type="password" placeholder="Minimum 8 characters" {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <FormField control={form.control} name="confirm" render={({ field }) => (
          <FormItem>
            <FormLabel>Confirm password</FormLabel>
            <FormControl><Input type="password" placeholder="Repeat password" {...field} /></FormControl>
            <FormMessage />
          </FormItem>
        )} />
        <Button className="w-full bg-orange-500 text-black hover:bg-orange-300" disabled={mutation.isPending}>
          {mutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Update Password
        </Button>
        {mutation.isSuccess ? <p className="text-sm text-emerald-300">Password updated. You can continue to subscriber access.</p> : null}
        {mutation.isError ? <p className="text-sm text-orange-200">Unable to update password. Use a fresh reset link.</p> : null}
      </form>
    </Form>
  );
}
