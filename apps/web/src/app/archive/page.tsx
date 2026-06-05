import { SectionHeading } from "@/components/neri-os/section-heading";
import { ArchiveBrowser } from "@/features/archive/archive-browser";

export default function ArchivePage() {
  return (
    <section className="neri-container py-16">
      <SectionHeading eyebrow="Historical Archive" title="Searchable proof database." copy="Browse previous cards, inspect results, and review historical units from /api/cards/archive." />
      <div className="mt-8"><ArchiveBrowser /></div>
    </section>
  );
}
