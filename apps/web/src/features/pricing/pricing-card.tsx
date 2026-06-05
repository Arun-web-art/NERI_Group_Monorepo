import Link from "next/link";
import { Check, CreditCard, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  "Full Today's NERI Card Access",
  "Daily Intelligence Picks",
  "Premium Sports Analysis",
  "Historical Proof Access",
  "Priority Updates",
  "Performance Tracking",
];

export function PricingCard() {
  return (
    <div className="neri-glass mx-auto max-w-2xl rounded-lg p-6 md:p-8">
      <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.28em] text-orange-300">NERI Premium Access</p>
          <h2 className="mt-4 text-5xl font-semibold text-white">$99<span className="text-xl text-slate-400"> / Week</span></h2>
          <p className="mt-4 text-slate-400">One premium offer. No tiers. No clutter.</p>
        </div>
        <div className="rounded-md border border-blue-300/20 bg-blue-400/10 px-4 py-3 text-sm text-blue-100">
          <ShieldCheck className="mr-2 inline h-4 w-4" />
          Stripe-ready checkout architecture
        </div>
      </div>
      <div className="mt-8 grid gap-3 md:grid-cols-2">
        {features.map((feature) => (
          <div key={feature} className="flex items-center gap-3 text-sm text-slate-200">
            <Check className="h-4 w-4 text-orange-300" />
            {feature}
          </div>
        ))}
      </div>
      <Button asChild size="lg" className="mt-8 w-full bg-orange-500 text-black hover:bg-orange-300">
        <Link href="/alerts"><CreditCard className="mr-2 h-4 w-4" /> Request Premium Access</Link>
      </Button>
    </div>
  );
}
