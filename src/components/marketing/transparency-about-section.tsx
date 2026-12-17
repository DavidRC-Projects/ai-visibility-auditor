"use client";

import { PreviewScrollReveal } from "@/src/components/brand/preview-scroll-reveal";
import { aboutCopy } from "@/src/lib/marketing/transparency";
import { ohako } from "@/src/lib/brand/ohako-styles";

import { GeoScoutSticker } from "./geo-scout-sticker";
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
        <PreviewScrollReveal delayMs={200} className="flex justify-center lg:justify-end">
          <GeoScoutSticker />
        </PreviewScrollReveal>
      </div>
    </TransparencySectionShell>
  );
}