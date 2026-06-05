"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Turnstile } from "@/components/neri-os/turnstile";
import { useSubscribeLead } from "@/hooks/use-leads";
import { leadSchema, type LeadPayload } from "@/services/leads-service";

export function LeadForm({ source = "website" }: { source?: string }) {
  const [turnstileToken, setTurnstileToken] = useState("");
  const form = useForm<LeadPayload>({
    resolver: zodResolver(leadSchema),
    defaultValues: { email: "", phone: "", source },
  });
  const mutation = useSubscribeLead();

  return (
    <Form {...form}>
      <form
        className="grid gap-3 md:grid-cols-[1fr_220px_auto]"
        onSubmit={form.handleSubmit((values) => mutation.mutate({ ...values, turnstileToken }))}
      >
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email</FormLabel>
              <FormControl><Input placeholder="you@company.com" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>SMS optional</FormLabel>
              <FormControl><Input placeholder="+1 555 0142" {...field} /></FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <Button type="submit" className="self-end bg-orange-500 text-black hover:bg-orange-300" disabled={mutation.isPending}>
          {mutation.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Send className="mr-2 h-4 w-4" />}
          Join Alerts
        </Button>
        <div className="md:col-span-3">
          <Turnstile onToken={setTurnstileToken} />
        </div>
        {mutation.isSuccess ? <p className="text-sm text-emerald-300 md:col-span-3">Alert request sent to the backend.</p> : null}
        {mutation.isError ? <p className="text-sm text-orange-200 md:col-span-3">Unable to submit right now. Confirm the backend endpoint is online.</p> : null}
      </form>
    </Form>
  );
}
