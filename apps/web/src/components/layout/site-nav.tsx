"use client";

import Link from "next/link";
import { Menu, ShieldCheck, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useUiStore } from "@/store/ui-store";

const navItems = [
  { href: "/card", label: "Today's Card" },
  { href: "/proof-wall", label: "Proof Wall" },
  { href: "/archive", label: "Archive" },
  { href: "/pricing", label: "Pricing" },
  { href: "/process", label: "Process" },
];

export function SiteNav() {
  const open = useUiStore((state) => state.mobileNavOpen);
  const setOpen = useUiStore((state) => state.setMobileNavOpen);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#03070d]/75 backdrop-blur-xl">
      <div className="neri-container flex h-20 items-center justify-between">
        <Link href="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-orange-300/30 bg-orange-400/10">
            <ShieldCheck className="h-5 w-5 text-orange-300" />
          </div>
          <div>
            <p className="text-sm font-semibold tracking-[0.28em] text-white">NERI</p>
            <p className="text-[10px] uppercase tracking-[0.24em] text-slate-400">Group Intelligence</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="text-sm text-slate-300 transition hover:text-white">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <Button asChild variant="ghost" className="text-slate-200 hover:bg-white/10 hover:text-white">
            <Link href="/login">Subscriber Login</Link>
          </Button>
          <Button asChild className="bg-orange-500 text-black hover:bg-orange-300">
            <Link href="/alerts">Join Daily Alerts</Link>
          </Button>
        </div>

        <Button
          size="icon"
          variant="ghost"
          className="lg:hidden"
          aria-label="Toggle navigation"
          onClick={() => setOpen(!open)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </Button>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-white/10 bg-[#07111f]/95 lg:hidden"
          >
            <div className="neri-container flex flex-col gap-2 py-5">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-md px-3 py-3 text-sm text-slate-200 hover:bg-white/10"
                >
                  {item.label}
                </Link>
              ))}
              <Button asChild className="mt-2 bg-orange-500 text-black hover:bg-orange-300">
                <Link href="/alerts" onClick={() => setOpen(false)}>Join Daily Alerts</Link>
              </Button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  );
}
