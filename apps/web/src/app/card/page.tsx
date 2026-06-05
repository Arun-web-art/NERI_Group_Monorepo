import { SectionHeading } from "@/components/neri-os/section-heading";
import { TodayCardPanel } from "@/features/cards/card-table";

export default function CardPage() {
  return (
    <section className="neri-container py-16">
      <SectionHeading eyebrow="Today's NERI Card" title="Current published intelligence card." copy="Dynamic rendering from /api/cards/today with loading, error, and empty states." />
      <div className="mt-8"><TodayCardPanel /></div>
    </section>
  );
}
