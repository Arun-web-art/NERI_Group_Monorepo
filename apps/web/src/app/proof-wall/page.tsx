import { SectionHeading } from "@/components/neri-os/section-heading";
import { ProofDashboard } from "@/features/proof/proof-dashboard";

export default function ProofWallPage() {
  return (
    <section className="neri-container py-16">
      <SectionHeading eyebrow="Proof Wall" title="The NERI trust engine." copy="Daily, weekly, monthly, yearly, total units, ROI, streaks, win percentage, and rolling unit graphs." />
      <div className="mt-8"><ProofDashboard /></div>
    </section>
  );
}
