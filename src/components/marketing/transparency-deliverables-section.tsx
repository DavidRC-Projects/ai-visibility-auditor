"use client";

import { PreviewScrollReveal } from "@/src/components/brand/preview-scroll-reveal";
import { deliverables } from "@/src/lib/marketing/transparency";

import { TransparencySectionShell } from "./transparency-section-shell";

export function TransparencyDeliverablesSection() {
  return (
    <TransparencySectionShell id="deliverables" className="border-t border-[#c4b5fd]/25">
      <PreviewScrollReveal>
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#6d28d9]">
          What you receive
        </p>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1e1b4b] sm:text-4xl">
          Loot drops — pick your depth
        </h2>
      </PreviewScrollReveal>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {(
          [
            { key: "free", data: deliverables.freeScan, accent: "border-[#047857]/40" },
            { key: "paid", data: deliverables.paidReport, accent: "border-[#7c3aed]/50" },
          ] as const
        ).map(({ key, data, accent }, cardIndex) => (
          <PreviewScrollReveal
            key={key}
            delayMs={cardIndex * 100}
            className={`transparency-loot-card rounded-3xl border-2 bg-white p-6 shadow-[6px_6px_0_#1e1b4b] ${accent}`}
          >
            <article className="h-full">
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-xl font-extrabold text-[#1e1b4b]">{data.title}</h3>
                <p className="text-2xl font-bold text-[#6d28d9]">{data.price}</p>
              </div>
              <ul className="mt-5 space-y-2.5 text-sm text-[#475569]">
                {data.items.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#ff6b35]" aria-hidden />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </article>
          </PreviewScrollReveal>
        ))}
      </div>
    </TransparencySectionShell>
  );
}