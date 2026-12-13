import type { ReactNode } from "react";

import { CustomerSiteHeader } from "@/src/components/brand/customer-site-header";

export function CustomerAppLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-full flex-col bg-[#07091a] text-white">
      <CustomerSiteHeader />
      <main className="flex-1 bg-gradient-to-br from-[#eef2ff] via-[#f5f3ff] to-[#e9d5ff] text-[#0f172a]">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-4 py-12 sm:px-6 sm:py-14">
          {children}
        </div>
      </main>
      <footer className="border-t border-white/10 bg-[#07091a] px-6 py-8 text-center text-xs text-white/45">
        Reports are stored for 30 days, then deleted. Sign in to open My reports.
      </footer>
    </div>
  );
}