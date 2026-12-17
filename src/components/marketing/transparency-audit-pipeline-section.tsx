"use client";

import { useEffect, useRef, useState } from "react";

import { PreviewScrollReveal } from "@/src/components/brand/preview-scroll-reveal";
import { auditPipelineSteps } from "@/src/lib/marketing/transparency";

import { TransparencySectionShell } from "./transparency-section-shell";

export function TransparencyAuditPipelineSection() {
  const pathRef = useRef<SVGPathElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const el = pathRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setDrawn(true);
          obs.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <TransparencySectionShell id="how-it-works" className="border-t border-[#c4b5fd]/25">
      <PreviewScrollReveal>
        <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#ff6b35]">
          How the audit works
        </p>
        <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-[#1e1b4b] sm:text-4xl">
          From your URL to a fix list
        </h2>
        <p className="mt-3 max-w-2xl text-sm text-[#64748b] sm:text-base">
          Same engine for free scan and paid report—the depth changes, not the honesty.
        </p>
      </PreviewScrollReveal>

      <div className="mt-10 flex flex-wrap gap-2">
        <span className="rounded-full bg-[#ecfdf5] px-3 py-1 text-[11px] font-bold uppercase text-[#047857]">
          Free = lite
        </span>
        <span className="rounded-full bg-[#f5f3ff] px-3 py-1 text-[11px] font-bold uppercase text-[#6d28d9]">
          Paid = full pass
        </span>
      </div>

      <div className="relative mt-8">
        <svg
          viewBox="0 0 4 320"
          className="absolute left-4 top-0 hidden h-full w-8 md:block"
          aria-hidden
        >
          <path
            ref={pathRef}
            d="M2 0 V320"
            fill="none"
            stroke="#a78bfa"
            strokeWidth="3"
            strokeLinecap="round"
            className={`transparency-pipeline-path ${drawn ? "pipeline-path-visible" : ""}`}
          />
        </svg>

        <ol className="space-y-4 md:pl-12">
          {auditPipelineSteps.map((step, i) => (
            <PreviewScrollReveal key={step.id} delayMs={i * 70}>
              <li className="rounded-2xl border border-[#0a0a0a]/10 bg-white p-5 shadow-[0_8px_30px_rgba(109,40,217,0.06)]">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1e1b4b] text-xs font-bold text-white">
                    {i + 1}
                  </span>
                  {step.free ? (
                    <span className="text-[10px] font-bold uppercase text-[#047857]">Free</span>
                  ) : null}
                  {step.paid ? (
                    <span className="text-[10px] font-bold uppercase text-[#6d28d9]">Paid</span>
                  ) : null}
                </div>
                <h3 className="mt-3 text-lg font-bold text-[#1e1b4b]">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#64748b]">{step.body}</p>
              </li>
            </PreviewScrollReveal>
          ))}
        </ol>
      </div>
    </TransparencySectionShell>
  );
}