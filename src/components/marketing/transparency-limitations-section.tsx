"use client";

import { PreviewScrollReveal } from "@/src/components/brand/preview-scroll-reveal";
import {
  customerFacingProviderList,
  PROVIDER_METHODOLOGY,
} from "@/src/lib/research/methodology";
import { limitationsCopy } from "@/src/lib/marketing/transparency";

import { TransparencySectionShell } from "./transparency-section-shell";

export function TransparencyLimitationsSection() {
  return (
    <TransparencySectionShell id="limitations" className="border-t border-[#c4b5fd]/25">
      <PreviewScrollReveal>
        <div className="transparency-limitations-panel rounded-3xl border-4 border-[#0a0a0a] bg-[#1e1b4b] p-6 text-white shadow-[10px_10px_0_#ff6b35] sm:p-8">
          <p className="text-[10px] font-bold uppercase tracking-[0.35em] text-[#fcd34d]">
            {limitationsCopy.label}
          </p>
          <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">{limitationsCopy.headline}</h2>
          <p className="mt-3 text-sm leading-relaxed text-white/85">{limitationsCopy.lead}</p>
          <ul className="mt-6 space-y-3 text-sm text-white/90">
            {limitationsCopy.rules.map((rule) => (
              <li key={rule} className="flex gap-3">
                <span className="font-mono text-[#c4b5fd]" aria-hidden>
                  ▸
                </span>
                <span>{rule}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 rounded-2xl bg-white/10 p-4 text-xs leading-relaxed text-white/80">
            Tests use {customerFacingProviderList()}. OpenAI: {PROVIDER_METHODOLOGY.openai.doesNotMeasure}{" "}
            Gemini: {PROVIDER_METHODOLOGY.gemini.doesNotMeasure}
          </p>
        </div>
      </PreviewScrollReveal>
    </TransparencySectionShell>
  );
}