export default function PrivacyPage() {
  return (
    <section className="neri-container py-16">
      <div className="neri-glass rounded-lg p-6">
        <p className="text-xs uppercase tracking-[0.28em] text-orange-300">Privacy</p>
        <h1 className="mt-4 text-4xl font-semibold text-white">Privacy Policy</h1>
        <div className="mt-6 space-y-4 text-slate-400">
          <p>NERI Group collects subscriber and lead information only to provide access, alerts, support, and product communications.</p>
          <p>Frontend forms are structured to send data through backend endpoints, including authentication and lead subscription APIs.</p>
          <p>Final data retention, processor, and regional compliance language should be reviewed before production launch.</p>
        </div>
      </div>
    </section>
  );
}
