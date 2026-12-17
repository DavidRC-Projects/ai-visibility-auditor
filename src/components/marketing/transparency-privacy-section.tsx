"use client";

import { useState } from "react";

import { PreviewScrollReveal } from "@/src/components/brand/preview-scroll-reveal";
import { privacyFaqs } from "@/src/lib/marketing/transparency";

import { TransparencySectionShell } from "./transparency-section-shell";

export function TransparencyPrivacySection() {
  const [openId, setOpenId] = useState<string | null>(privacyFaqs[0]?.id ?? null);

  return (
    <TransparencySectionShell id="privacy" className="border-t border-[#c4b5fd]/25 pb-20">
      <PreviewScrollReveal>
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#6d28d9]">
          Privacy and data
        </p>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1e1b4b] sm:text-4xl">
          Your data, explained like a human
        </h2>
        <p className="mt-3 text-sm text-[#64748b]">
          Tap a question—no legalese maze, just what we store and why.
        </p>
      </PreviewScrollReveal>

      <ul className="mt-8 space-y-2">
        {privacyFaqs.map((faq, i) => {
          const open = openId === faq.id;
          return (
            <PreviewScrollReveal key={faq.id} delayMs={i * 50}>
              <li className="overflow-hidden rounded-2xl border border-[#0a0a0a]/10 bg-white shadow-sm">
                <button
                  type="button"
                  className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  onClick={() => setOpenId(open ? null : faq.id)}
                  aria-expanded={open}
                >
                  <span className="font-semibold text-[#1e1b4b]">{faq.question}</span>
                  <span
                    className="text-xl font-light text-[#6d28d9] transition"
                    aria-hidden
                  >
                    {open ? "−" : "+"}
                  </span>
                </button>
                {open ? (
                  <p className="border-t border-[#e2e8f0] px-5 py-4 text-sm leading-relaxed text-[#475569]">
                    {faq.answer}
                  </p>
                ) : null}
              </li>
            </PreviewScrollReveal>
          );
        })}
      </ul>
    </TransparencySectionShell>
  );
}