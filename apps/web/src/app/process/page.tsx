import { BarChart3, Filter, LineChart, Radar, ShieldCheck } from "lucide-react";
import { SectionHeading } from "@/components/neri-os/section-heading";

const steps = [
  ["Signal Detection", "Identify market, matchup, roster, and timing signals across the sports intelligence surface.", Radar],
  ["Momentum Analysis", "Evaluate form, pace, injury context, schedule pressure, and late information movement.", LineChart],
  ["Fair Value Assessment", "Compare observed conditions against modeled fair value without exposing proprietary formulas.", BarChart3],
  ["Edge Filtering", "Remove noisy, low-conviction opportunities before any public card is published.", Filter],
  ["Public Proof Tracking", "Publish status, result, units, and historical performance for transparent accountability.", ShieldCheck],
] as const;

export default function ProcessPage() {
  return (
    <section className="neri-container py-16">
      <SectionHeading eyebrow="Intelligence Process" title="Built for discipline, transparency, and repeatability." />
      <div className="mt-10 grid gap-4">
        {steps.map(([title, copy, Icon], index) => (
          <div key={title} className="neri-glass grid gap-4 rounded-lg p-6 md:grid-cols-[80px_1fr]">
            <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-orange-400/10 text-orange-300">
              <Icon className="h-6 w-6" />
            </div>
            <div>
              <p className="font-mono text-sm text-slate-500">0{index + 1}</p>
              <h2 className="mt-1 text-2xl font-semibold text-white">{title}</h2>
              <p className="mt-2 max-w-3xl text-slate-400">{copy}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
