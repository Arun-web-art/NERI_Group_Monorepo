import { Mail } from "lucide-react";
import { SectionHeading } from "@/components/neri-os/section-heading";

export default function ContactPage() {
  return (
    <section className="neri-container py-16">
      <SectionHeading eyebrow="Contact" title="Speak with NERI Group." copy="For subscriber access, partnerships, or media inquiries, route requests through the operating team." />
      <div className="neri-glass mt-8 max-w-2xl rounded-lg p-6">
        <Mail className="h-8 w-8 text-orange-300" />
        <h2 className="mt-4 text-2xl font-semibold text-white">intelligence@nerigroup.com</h2>
        <p className="mt-3 text-slate-400">Connect this page to the existing backend contact endpoint when the dashboard project is deployed.</p>
      </div>
    </section>
  );
}
