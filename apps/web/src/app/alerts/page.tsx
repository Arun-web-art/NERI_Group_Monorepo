import { SectionHeading } from "@/components/neri-os/section-heading";
import { LeadForm } from "@/features/leads/lead-form";

export default function AlertsPage() {
  return (
    <section className="neri-container py-16">
      <SectionHeading eyebrow="Join Daily Alerts" title="Receive the NERI intelligence briefing." copy="Premium email capture with optional SMS support. The frontend posts to /api/leads/subscribe." />
      <div className="neri-glass mt-8 rounded-lg p-6"><LeadForm source="daily-alerts" /></div>
    </section>
  );
}
