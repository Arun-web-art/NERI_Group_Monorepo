import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { Providers } from "@/app/providers";
import { PageShell } from "@/components/layout/page-shell";

export const metadata: Metadata = {
  title: "NERI Group | Predictive Sports Intelligence",
  description: "Data-driven sports intelligence powered by pattern analysis, momentum evaluation, and transparent public proof.",
  openGraph: {
    title: "NERI Group | Predictive Sports Intelligence",
    description: "Premium sports intelligence operating system for transparent analytics.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans antialiased">
        <Providers>
          <PageShell>{children}</PageShell>
        </Providers>
      </body>
    </html>
  );
}
