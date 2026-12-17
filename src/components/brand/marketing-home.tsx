"use client";

import { useEffect, useState } from "react";
import { FreeScanForm } from "@/app/components/free-scan-form";
import { IntakeFormWithAccount } from "@/app/components/intake-form";
import { AppButtonAnchor, AppButtonLink } from "@/src/components/brand/app-button";
import { CustomerSiteHeader } from "@/src/components/brand/customer-site-header";
import { PreviewScrollReveal } from "@/src/components/brand/preview-scroll-reveal";
import { ScoreCountUp } from "@/src/components/brand/score-count-up";
import { VisibilityScene } from "@/src/components/brand/visibility-scene";
import { customer } from "@/src/lib/brand/customer-theme";
import { ohako } from "@/src/lib/brand/ohako-styles";

const STEPS = [
  {
    n: "01",
    icon: "shop",
    title: "Run a free scan",
    body: "Check crawlability and sample AI API answers — no account required.",
  },
  {
    n: "02",
    icon: "chart",
    title: "Upgrade for full analysis",
    body: "Ten customer-style questions across OpenAI and Gemini with competitor and citation evidence.",
  },
  {
    n: "03",
    icon: "doc",
    title: "See missed opportunities",
    body: "Paid report shows where competitors appear instead of you—and a prioritised fix plan.",
  },
] as const;

const TICKER = [
  { label: "AI search", icon: "spark" },
  { label: "Visibility", icon: "bars" },
  { label: "Competitors", icon: "trophy" },
  { label: "Local business", icon: "pin" },
  { label: "PDF report", icon: "doc" },
  { label: "Actionable insights", icon: "bolt" },
] as const;

export type IntakePrefill = {
  businessName?: string;
  website?: string;
};

type Props = {
  devCheckout?: boolean;
  intakePrefill?: IntakePrefill;
};

export function MarketingHome({ devCheckout, intakePrefill }: Props) {
  const [checkoutCancelled, setCheckoutCancelled] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cancelled = params.get("cancelled");
    setCheckoutCancelled(cancelled === "1");
    if (params.get("upgrade") === "1") {
      document.getElementById("intake")?.scrollIntoView({ behavior: "smooth" });
    }
  }, []);

  return (
    <div className="min-h-full bg-[#07091a] text-white">
      <CustomerSiteHeader />

      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-24 top-0 h-[520px] w-[520px] rounded-full bg-[#6d28d9]/35 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-[#1d4ed8]/30 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-16">
          <div>
            <h1 className="preview-hero-title text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl">
              Is AI recommending
              <br />
              <span className="bg-gradient-to-r from-white from-20% to-[#c084fc] bg-clip-text text-transparent">
                your competitors?
              </span>
            </h1>
            <p className="mt-4 max-w-md text-sm text-white/70 sm:text-base">
              Find where you&apos;re missing potential customers in ChatGPT and Gemini API
              tests—and get a practical plan to improve. Not another SEO subscription.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <AppButtonLink href="#free-scan" size="lg" className="w-full sm:w-auto">
                Run free scan
              </AppButtonLink>
              <AppButtonLink href="#intake" size="lg" variant="secondary" className="w-full sm:w-auto">
                Full report £19.99
              </AppButtonLink>
              <AppButtonAnchor
                href="#result"
                size="lg"
                variant="secondary"
                className="w-full sm:w-auto"
              >
                <FlaskIcon />
                See sample result
              </AppButtonAnchor>
            </div>
          </div>

          <VisibilityScene />
        </div>

        <div className="relative border-t border-white/10">
          <div className="mx-auto flex max-w-6xl items-center gap-6 overflow-x-auto px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.14em] text-white/65 sm:px-6">
            {TICKER.map((item) => (
              <span key={item.label} className="inline-flex shrink-0 items-center gap-2">
                <TickerIcon name={item.icon} />
                {item.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      <div className="relative overflow-hidden bg-gradient-to-br from-[#eef2ff] via-[#f5f3ff] to-[#e9d5ff] text-[#0f172a]">
        <div className="pointer-events-none absolute right-[42%] top-6 hidden h-40 w-56 opacity-80 lg:block" aria-hidden>
          <svg viewBox="0 0 220 120" className="h-full w-full">
            <path d="M20 100c40-10 70-40 90-70" fill="none" stroke="#93c5fd" strokeWidth="3" strokeLinecap="round" />
            <path d="M150 40l18-22 8 10" fill="none" stroke="#60a5fa" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
            {[40, 70, 100, 130].map((x, i) => (
              <rect key={x} x={x} y={88 - i * 16} width="16" height={20 + i * 16} rx="4" fill={i === 3 ? "#818cf8" : "#bfdbfe"} opacity={0.7 + i * 0.08} />
            ))}
          </svg>
        </div>

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="flex flex-col gap-10 lg:gap-14">
            <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-x-12 xl:gap-x-16">
              <section className="min-w-0">
                <p className="inline-flex rounded-full bg-white/70 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-[#6d28d9]">
                  How to play
                </p>
                <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-[#1e1b4b] sm:text-4xl lg:text-[2.5rem] lg:leading-[1.1]">
                  Three steps to find missed customers
                </h2>
                <p className="mt-3 max-w-xl text-sm text-[#64748b] sm:text-base">
                  AI Visibility Report · <strong>£19.99</strong> introductory one-off (planned
                  £29.99 after validation).
                </p>
                <ol className="mt-8 space-y-4">
                  {STEPS.map((step) => (
                    <li
                      key={step.n}
                      className="rounded-2xl bg-white p-5 shadow-[0_8px_30px_rgba(109,40,217,0.08)]"
                    >
                      <div className="flex items-start gap-4">
                        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#7c3aed] text-sm font-bold text-[#6d28d9]">
                          {step.n}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2.5">
                            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5f3ff] text-[#6d28d9]">
                              <StepGlyph name={step.icon} />
                            </span>
                            <h3 className="font-bold text-[#1e1b4b]">{step.title}</h3>
                          </div>
                          <p className="mt-2 text-sm leading-relaxed text-[#64748b]">{step.body}</p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>

              <section
                id="free-scan"
                className="min-w-0 rounded-3xl bg-white p-6 shadow-[0_20px_60px_rgba(109,40,217,0.12)] sm:p-8 lg:sticky lg:top-24 lg:self-start"
              >
                <p className="inline-flex rounded-full bg-[#ecfdf5] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#047857]">
                  Free scan
                </p>
                <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-[#1e1b4b] sm:text-3xl">
                  Quick AI visibility check
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[#64748b]">
                  Limited crawl plus two sample API questions. Evidence-based teaser — not the full
                  competitor report.
                </p>
                <FreeScanForm />
              </section>
            </div>

            <section
              id="intake"
              className="mx-auto w-full max-w-3xl rounded-3xl bg-white p-6 shadow-[0_20px_60px_rgba(109,40,217,0.12)] sm:p-8 lg:max-w-5xl lg:p-10"
            >
              <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:items-start lg:gap-10 xl:gap-14">
                <div className="min-w-0">
                  <p className="inline-flex rounded-full bg-[#f5f3ff] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#6d28d9]">
                    Full report — £19.99
                  </p>
                  <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-[#1e1b4b] sm:text-3xl">
                    Paid report details
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[#64748b]">
                    Sign in, submit your site, then track progress and download your PDF from My
                    reports (kept for 30 days).
                  </p>
                  {checkoutCancelled && (
                    <p className={`${customer.cardSoft} mt-4`} role="status">
                      Checkout was cancelled — no charge was made. You can submit again when you are
                      ready.
                    </p>
                  )}
                  {devCheckout && (
                    <p className={`${customer.cardSoft} mt-4`}>
                      Dev mode: no Stripe charge. After submit, use{" "}
                      <strong>Start report (dev)</strong> on your private status page.
                    </p>
                  )}
                  {!devCheckout && (
                    <p className={`${customer.muted} mt-4`}>
                      After secure payment you can close the browser — open My reports when you
                      return. Email is optional only if Resend is configured.
                    </p>
                  )}
                  <ul className="mt-6 hidden space-y-2 text-sm text-[#64748b] lg:block">
                    <li>10 customer-style questions across OpenAI and Gemini</li>
                    <li>Competitor opportunity finder and fix plan</li>
                    <li>Downloadable PDF while your report is active (30 days)</li>
                  </ul>
                </div>
                <div className="mt-6 min-w-0 lg:mt-0">
                  <IntakeFormWithAccount variant="preview" prefill={intakePrefill} />
                </div>
              </div>
            </section>
          </div>
        </div>

      {/* Report mock */}
      <section id="result" className="border-t border-[#c4b5fd]/30 px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-3xl lg:max-w-4xl">
          <PreviewScrollReveal>
            <p className={`${ohako.sectionLabel} text-[#ff6b35]`}>Sample report</p>
            <h2 className={`${ohako.h2} mt-2`}>Northline Plumbing</h2>
          </PreviewScrollReveal>

          <PreviewScrollReveal delayMs={100}>
            <div className="mt-10 space-y-3">
              <div className={`${ohako.card} border-l-4 border-red-400 bg-red-50/80`}>
                <p className="text-[11px] font-bold uppercase text-red-800">Missing</p>
                <p className="mt-1 font-bold text-[#0a0a0a]">Emergency plumber in Manchester</p>
                <p className="mt-2 text-sm text-[#0a0a0a]/75">
                  Competitors appeared in both provider answers tested. Your business
                  appeared in 0.
                </p>
              </div>
              <div className={`${ohako.card} border-l-4 border-amber-400 bg-amber-50/80`}>
                <p className="text-[11px] font-bold uppercase text-amber-900">Weak visibility</p>
                <p className="mt-1 font-bold text-[#0a0a0a]">Boiler repair near Manchester</p>
                <p className="mt-2 text-sm text-[#0a0a0a]/75">
                  You appeared in 1 of 2 provider answers. Competitors appeared more often.
                </p>
              </div>
              <div className={`${ohako.card} border-l-4 border-[#7c3aed] bg-[#f5f3ff]`}>
                <p className="text-[11px] font-bold uppercase text-[#6d28d9]">Fix plan</p>
                <p className="mt-1 font-bold text-[#0a0a0a]">Priority 1 — Emergency plumbing page</p>
                <p className="mt-2 text-sm text-[#0a0a0a]/75">
                  FAQs, structured data, and page outline tied to the missed query—not generic SEO
                  advice.
                </p>
              </div>
              <div className={`${ohako.resultCard} overflow-visible border-2 border-[#0a0a0a] p-5`}>
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#6d28d9]">
                  Visibility score
                </p>
                <p className="mt-2 text-4xl font-bold text-[#1e1b4b]">
                  <ScoreCountUp target={58} />
                  <span className="text-lg font-normal text-[#94a3b8]">/100</span>
                </p>
                <AppButtonLink href="#intake" size="sm" className="mt-4">
                  Get your £19.99 report
                </AppButtonLink>
              </div>
            </div>
          </PreviewScrollReveal>
        </div>
      </section>
      </div>

      <footer className="border-t border-white/10 bg-[#07091a] px-6 py-10 text-center text-xs text-white/45">
        AI Visibility Auditor — visibility reports for local and service businesses.
      </footer>
    </div>
  );
}

function StepGlyph({ name }: { name: (typeof STEPS)[number]["icon"] }) {
  if (name === "shop") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
        <path d="M4 10l2-5h12l2 5M5 10h14v9H5z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        <path d="M9 19v-5h6v5" fill="none" stroke="currentColor" strokeWidth="1.8" />
      </svg>
    );
  }
  if (name === "chart") {
    return (
      <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
        <path d="M4 19V10M10 19V6M16 19v-7M21 19H3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
      <path d="M7 3h7l5 5v13H7z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M14 3v5h5M9 13h6M9 17h4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function FlaskIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
      <path d="M9 3h6M10 3v6L5 20a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2L14 9V3" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function TickerIcon({ name }: { name: (typeof TICKER)[number]["icon"] }) {
  const common = { width: 14, height: 14, viewBox: "0 0 24 24", "aria-hidden": true as const };
  if (name === "spark") {
    return (
      <svg {...common}>
        <path d="M12 2l1.2 6.2L19 10l-5.8 1.8L12 18l-1.2-6.2L5 10l5.8-1.8L12 2z" fill="#c4b5fd" />
      </svg>
    );
  }
  if (name === "bars") {
    return (
      <svg {...common}>
        <path d="M4 19V10M10 19V5M16 19v-7M22 19H2" fill="none" stroke="#a5b4fc" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "trophy") {
    return (
      <svg {...common}>
        <path d="M8 4h8v5a4 4 0 0 1-8 0V4zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v3M9 20h6" fill="none" stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
    );
  }
  if (name === "pin") {
    return (
      <svg {...common}>
        <path d="M12 21s7-6 7-11a7 7 0 1 0-14 0c0 5 7 11 7 11z" fill="none" stroke="#c084fc" strokeWidth="1.8" />
        <circle cx="12" cy="10" r="2" fill="#c084fc" />
      </svg>
    );
  }
  if (name === "doc") {
    return (
      <svg {...common}>
        <path d="M7 3h7l5 5v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" fill="none" stroke="#a5b4fc" strokeWidth="1.8" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" fill="#facc15" />
    </svg>
  );
}