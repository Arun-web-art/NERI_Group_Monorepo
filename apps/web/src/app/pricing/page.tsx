import { SectionHeading } from "@/components/neri-os/section-heading";
import { PricingCard } from "@/features/pricing/pricing-card";

export default function PricingPage() {
  return (
    <section className="neri-container py-16">
      <SectionHeading eyebrow="Pricing" title="NERI Premium Access." copy="One simple offer for subscriber intelligence. No tiers, no monthly ladder, no enterprise noise." />
      <div className="mt-10"><PricingCard /></div>
    </section>
  );
}
