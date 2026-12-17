"use client";

import { PreviewScrollReveal } from "@/src/components/brand/preview-scroll-reveal";
import { aboutCopy } from "@/src/lib/marketing/transparency";
import { ohako } from "@/src/lib/brand/ohako-styles";

import { TransparencySectionShell } from "./transparency-section-shell";

export function TransparencyAboutSection() {
  return (
    <TransparencySectionShell id="about">
      <div className="grid gap-10 lg:grid-cols-[1fr_minmax(0,220px)] lg:items-center">
        <div>
          <PreviewScrollReveal>
            <p className={`${ohako.sectionLabel} text-[#6d28d9]`}>{aboutCopy.label}</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1e1b4b] sm:text-4xl">
              {aboutCopy.headline}
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#475569]">{aboutCopy.lead}</p>
          </PreviewScrollReveal>
          <PreviewScrollReveal delayMs={120} className="mt-6 space-y-3">
            {aboutCopy.audience.map((line) => (
              <p
                key={line}
                className="rounded-2xl border border-[#c4b5fd]/40 bg-white/80 px-4 py-3 text-sm leading-relaxed text-[#334155] shadow-sm"
              >
                {line}
              </p>
            ))}
          </PreviewScrollReveal>
        </div>
        <PreviewScrollReveal delayMs={200} className="hidden justify-center lg:flex">
          <div className="transparency-sticker-float relative rounded-3xl border-2 border-[#0a0a0a] bg-[#fef08a] p-6 shadow-[8px_8px_0_#0a0a0a]">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#0a0a0a]/70">
              GEO scout
            </p>
            <p className="mt-2 text-xl font-extrabold text-[#1e1b4b]">Ask the machines.</p>
            <p className="mt-2 text-sm text-[#475569]">Fix what they say.</p>
            <svg viewBox="0 0 80 80" className="mt-4 h-20 w-20" aria-hidden>
              <circle cx="40" cy="40" r="28" fill="#c4b5fd" opacity="0.5" />
              <path
                d="M28 48l8-16h16l8 16"
                fill="none"
                stroke="#6d28d9"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <circle cx="32" cy="36" r="3" fill="#0a0a0a" />
              <circle cx="48" cy="36" r="3" fill="#0a0a0a" />
            </svg>
          </div>
        </PreviewScrollReveal>
      </div>
    </TransparencySectionShell>
  );
}