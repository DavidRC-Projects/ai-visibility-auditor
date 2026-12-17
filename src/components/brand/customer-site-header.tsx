import Link from "next/link";

import { AppButtonLink } from "@/src/components/brand/app-button";
import { AuthNav } from "@/src/components/brand/auth-nav";
import { PRODUCT_NAME } from "@/src/lib/brand/product";

export function CustomerSiteHeader() {
  return (
    <header className="sticky top-0 z-50 flex items-center justify-between gap-4 border-b border-white/10 bg-[#07091a]/90 px-4 py-3 backdrop-blur sm:px-6">
      <div className="flex min-w-0 items-center gap-3 text-sm">
        <Link href="/" className="flex items-center gap-2 font-semibold text-white">
          <LogoMark />
          <span className="hidden sm:inline">{PRODUCT_NAME}</span>
        </Link>
        <span className="hidden h-4 w-px bg-white/20 md:block" />
        <span className="hidden items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-white/70 md:flex">
          <span className="rounded-full border border-[#c4b5fd]/70 px-2 py-0.5 text-[10px] text-[#ddd6fe]">
            No. 01
          </span>
          GEO · transparency
        </span>
      </div>
      <nav
        className="hidden items-center gap-4 text-xs font-semibold text-white/75 md:flex"
        aria-label="Explore"
      >
        <a href="/#about" className="hover:text-white">
          About
        </a>
        <a href="/#how-it-works" className="hover:text-white">
          How it works
        </a>
        <a href="/#result" className="hover:text-white">
          Sample
        </a>
      </nav>
      <div className="flex shrink-0 items-center gap-3">
        <AuthNav />
        <AppButtonLink href="/#free-scan" size="sm">
          Free scan
        </AppButtonLink>
      </div>
    </header>
  );
}

function LogoMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
      <path
        d="M4 16l4-5 3 3 5-7 4 5"
        fill="none"
        stroke="#c084fc"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M4 19h16" stroke="#818cf8" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}