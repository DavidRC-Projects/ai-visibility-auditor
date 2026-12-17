"use client";

import { useState } from "react";

import { PreviewScrollReveal } from "@/src/components/brand/preview-scroll-reveal";
import {
  methodologyIntro,
  methodologyProviders,
} from "@/src/lib/marketing/transparency";

import { TransparencySectionShell } from "./transparency-section-shell";

export function TransparencyMethodologySection() {
  const [flipped, setFlipped] = useState<string | null>(methodologyProviders[0]?.id ?? null);

  return (
    <TransparencySectionShell id="methodology" className="border-t border-[#c4b5fd]/25">
      <PreviewScrollReveal>
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#ff6b35]">
          Methodology
        </p>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1e1b4b] sm:text-4xl">
          What we actually measure
        </h2>
        <p className="mt-3 text-sm text-[#64748b] sm:text-base">{methodologyIntro}</p>
      </PreviewScrollReveal>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {methodologyProviders.map((provider, i) => {
          const open = flipped === provider.id;
          return (
            <PreviewScrollReveal key={provider.id} delayMs={i * 80}>
              <button
                type="button"
                className="group h-full w-full rounded-2xl border-2 border-[#0a0a0a] bg-white p-5 text-left shadow-[4px_4px_0_#0a0a0a] transition hover:-translate-y-0.5"
                onClick={() => setFlipped(open ? null : provider.id)}
                aria-expanded={open}
              >
                <p className="text-[11px] font-bold uppercase tracking-wide text-[#6d28d9]">
                  {provider.label}
                </p>
                <p className="mt-2 text-sm font-semibold text-[#1e1b4b]">
                  {open ? "What we do not claim" : "What we test"}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                  {open ? provider.doesNotMeasure : provider.measures}
                </p>
                <p className="mt-4 text-xs font-bold uppercase tracking-wide text-[#ff6b35]">
                  {open ? "Tap to flip back" : "Tap for limits"}
                </p>
              </button>
            </PreviewScrollReveal>
          );
        })}
      </div>
    </TransparencySectionShell>
  );
}