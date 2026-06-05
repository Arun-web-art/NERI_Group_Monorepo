import { ProtectedSubscriberArea } from "@/features/auth/protected-subscriber";

export default function SubscriberPage() {
  return (
    <section className="neri-container py-16">
      <ProtectedSubscriberArea />
    </section>
  );
}
