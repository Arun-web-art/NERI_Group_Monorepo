import Link from "next/link";

const footerLinks = [
  { href: "/card", label: "Today's Card" },
  { href: "/proof-wall", label: "Proof Wall" },
  { href: "/archive", label: "Archive" },
  { href: "/contact", label: "Contact" },
  { href: "/reset-password", label: "Reset Access" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-black/30 py-10">
      <div className="neri-container flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="text-sm font-semibold tracking-[0.3em] text-white">NERI GROUP</p>
          <p className="mt-2 max-w-md text-sm text-slate-400">
            Predictive Sports Intelligence for disciplined, transparent sports analysis. NERI is not a sportsbook or casino.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-sm text-slate-400">
          {footerLinks.map((item) => (
            <Link key={item.href} href={item.href} className="hover:text-white">
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
