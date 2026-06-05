import Link from "next/link";
import { ArrowRight, BarChart3, Brain, LineChart, Lock, Radar, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatedSection } from "@/components/neri-os/animated-section";
import { SectionHeading } from "@/components/neri-os/section-heading";
import { TodayCardPanel } from "@/features/cards/card-table";
import { LeadForm } from "@/features/leads/lead-form";
import { PricingCard } from "@/features/pricing/pricing-card";
import { ProofDashboard } from "@/features/proof/proof-dashboard";

const process = [
  { title: "Signal Detection", icon: Radar },
  { title: "Momentum Analysis", icon: LineChart },
  { title: "Fair Value Assessment", icon: BarChart3 },
  { title: "Edge Filtering", icon: ShieldCheck },
  { title: "Public Proof Tracking", icon: Lock },
];

export default function HomePage() {
  return (
    <>
      <section className="relative min-h-[calc(100vh-80px)] overflow-hidden">
        <div className="absolute inset-0 neri-grid-bg opacity-90" />
        <div className="absolute inset-x-0 top-0 h-px animate-shimmer bg-gradient-to-r from-transparent via-orange-300 to-transparent" />
        <div className="absolute left-0 top-24 h-full w-full animate-scanline bg-gradient-to-b from-transparent via-blue-300/10 to-transparent" />
        <div className="neri-container relative grid min-h-[calc(100vh-80px)] items-center gap-12 py-20 lg:grid-cols-[1.05fr_.95fr]">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.36em] text-orange-300">NERI Group</p>
            <h1 className="neri-text-gradient mt-5 max-w-5xl text-5xl font-semibold tracking-tight md:text-7xl">
              Predictive Sports Intelligence
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300 md:text-xl">
              Data-driven sports intelligence powered by pattern analysis, momentum evaluation, and transparent public proof.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" className="bg-orange-500 text-black hover:bg-orange-300">
                <Link href="/card">View Today's Card <ArrowRight className="ml-2 h-4 w-4" /></Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="border-white/15 bg-white/5 hover:bg-white/10">
                <Link href="/alerts">Join Daily Alerts</Link>
              </Button>
            </div>
          </div>
          <div className="neri-glass rounded-lg p-5">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-slate-400">Live Intelligence Feed</p>
                <h2 className="mt-2 text-2xl font-semibold text-white">Today's NERI Card</h2>
              </div>
              <Brain className="h-8 w-8 text-orange-300" />
            </div>
            <TodayCardPanel />
          </div>
        </div>
      </section>

      <AnimatedSection className="neri-container py-20">
        <SectionHeading eyebrow="Proof Wall" title="Transparent performance, public by design." copy="The trust engine surfaces live record, units, ROI, streaks, and rolling performance history directly from backend proof endpoints." />
        <div className="mt-8"><ProofDashboard preview /></div>
      </AnimatedSection>

      <AnimatedSection className="neri-container py-20">
        <SectionHeading eyebrow="How NERI Works" title="A disciplined intelligence process, without exposing proprietary formulas." />
        <div className="mt-10 grid gap-4 md:grid-cols-5">
          {process.map((step, index) => (
            <div key={step.title} className="neri-glass rounded-lg p-5">
              <step.icon className="h-6 w-6 text-orange-300" />
              <p className="mt-6 font-mono text-sm text-slate-500">0{index + 1}</p>
              <h3 className="mt-2 text-lg font-semibold text-white">{step.title}</h3>
            </div>
          ))}
        </div>
      </AnimatedSection>

      <AnimatedSection className="neri-container py-20">
        <SectionHeading eyebrow="Premium Access" title="One clear subscription for elite daily intelligence." />
        <div className="mt-8"><PricingCard /></div>
      </AnimatedSection>

      <AnimatedSection className="border-y border-white/10 bg-white/[0.025] py-20">
        <div className="neri-container">
          <SectionHeading eyebrow="Daily Alerts" title="Join the intelligence briefing." copy="Email is required. SMS is optional. Submissions are sent through the backend lead capture endpoint." />
          <div className="neri-glass mt-8 rounded-lg p-5"><LeadForm source="homepage" /></div>
        </div>
      </AnimatedSection>
    </>
  );
}
