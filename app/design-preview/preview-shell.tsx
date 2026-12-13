"use client";

import Link from "next/link";

import { IntakeForm } from "@/app/components/intake-form";
import { AppButtonAnchor, AppButtonLink } from "@/src/components/brand/app-button";
import { PreviewScrollReveal } from "@/src/components/brand/preview-scroll-reveal";
import { ScoreCountUp } from "@/src/components/brand/score-count-up";
import { VisibilityScene } from "@/src/components/brand/visibility-scene";
import { ohako } from "@/src/lib/brand/ohako-styles";

const STEPS = [
  {
    n: "01",
    icon: "shop",
    title: "Submit your business",
    body: "Same fields as today — we probe your URL safely before checkout.",
  },
  {
    n: "02",
    icon: "chart",
    title: "We run the analysis",
    body: "Crawl, competitors, and provider tests with live status updates.",
  },
  {
    n: "03",
    icon: "doc",
    title: "Meet your result card",
    body: "Animated score reveal, evidence, shareable PDF.",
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

export function DesignPreviewShell() {
  return (
    <div className="min-h-full bg-[#07091a] text-white">
      <div className="bg-gradient-to-r from-[#312e81] via-[#6d28d9] to-[#2563eb] px-4 py-2 text-center text-[11px] font-medium text-white/90 sm:text-xs">
        <span aria-hidden className="mr-2">
          ✦
        </span>
        Design preview — search scene. Production homepage unchanged.{" "}
        <Link href="/" className="font-semibold text-white underline">
          Live site →
        </Link>
      </div>

      <header className="sticky top-0 z-50 flex items-center justify-between border-b border-white/10 bg-[#07091a]/90 px-4 py-3 backdrop-blur sm:px-6">
        <div className="flex min-w-0 items-center gap-3 text-sm">
          <span className="flex items-center gap-2 font-semibold">
            <LogoMark />
            <span className="hidden sm:inline">AI Visibility Auditor</span>
          </span>
          <span className="hidden h-4 w-px bg-white/20 md:block" />
          <span className="hidden items-center gap-2 text-[11px] font-semibold uppercase tracking-wide text-white/70 md:flex">
            <span className="rounded-full border border-[#c4b5fd]/70 px-2 py-0.5 text-[10px] text-[#ddd6fe]">
              No. 01
            </span>
            AI visibility · report
          </span>
        </div>
        <div className="flex items-center gap-2">
          <AppButtonLink href="#intake" size="sm">
            Start
          </AppButtonLink>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="pointer-events-none absolute -right-24 top-0 h-[520px] w-[520px] rounded-full bg-[#6d28d9]/35 blur-3xl" />
        <div className="pointer-events-none absolute bottom-0 left-0 h-72 w-72 rounded-full bg-[#1d4ed8]/30 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:py-16">
          <div>
            <h1 className="preview-hero-title text-5xl font-extrabold leading-[0.9] tracking-tight sm:text-7xl">
              AI
              <br />
              <span className="bg-gradient-to-r from-white from-20% to-[#c084fc] bg-clip-text text-transparent">
                VISIBILITY
              </span>
            </h1>
            <div className="mt-8 flex flex-wrap gap-3">
              <AppButtonLink href="#intake" size="lg">
                Start your report
              </AppButtonLink>
              <AppButtonAnchor href="#result" size="lg" variant="secondary">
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

        <div className="relative mx-auto grid max-w-6xl items-start gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2">
          <section>
            <p className="inline-flex rounded-full bg-white/70 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.22em] text-[#6d28d9]">
              How to play
            </p>
            <h2 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-[#1e1b4b] sm:text-5xl">
              Three steps to
              <br />
              your score
            </h2>
            <p className="mt-3 text-sm text-[#64748b] sm:text-base">
              Get your AI visibility score in just a few minutes.
            </p>
            <ol className="mt-8 space-y-4">
              {STEPS.map((step) => (
                <li
                  key={step.n}
                  className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-[0_8px_30px_rgba(109,40,217,0.08)]"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-[#7c3aed] text-sm font-bold text-[#6d28d9]">
                    {step.n}
                  </span>
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f5f3ff] text-[#6d28d9]">
                    <StepGlyph name={step.icon} />
                  </span>
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wide text-[#7c3aed]">
                      Step {step.n}
                    </p>
                    <h3 className="font-bold text-[#1e1b4b]">{step.title}</h3>
                    <p className="mt-0.5 text-sm text-[#64748b]">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section id="intake" className="rounded-3xl bg-white p-6 shadow-[0_20px_60px_rgba(109,40,217,0.12)] sm:p-8">
            <p className="inline-flex rounded-full bg-[#f5f3ff] px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#6d28d9]">
              Start your report
            </p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1e1b4b]">
              Your details
            </h2>
            <p className="mt-2 text-sm text-[#64748b]">
              Same checkout and report flow as the live site.
            </p>
            <IntakeForm variant="preview" />
          </section>
        </div>

      {/* Report mock */}
      <section id="result" className="px-6 py-20">
        <div className="mx-auto max-w-2xl">
          <PreviewScrollReveal>
            <p className={`${ohako.sectionLabel} text-[#ff6b35]`}>Completed report</p>
            <h2 className={`${ohako.h2} mt-2`}>Robert Page Films</h2>
          </PreviewScrollReveal>

          <PreviewScrollReveal delayMs={100}>
            <div
              className={`${ohako.resultCard} mt-10 overflow-visible border-2 border-[#0a0a0a]`}
            >
              <div className="grid bg-[#07091a] text-white sm:grid-cols-2">
                <div className="relative flex items-center justify-center bg-[radial-gradient(circle_at_30%_40%,rgba(99,102,241,0.35),transparent_60%)] p-4">
                  <VisibilityScene className="max-w-sm" />
                </div>
                <div className="flex flex-col justify-center p-8">
                  <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#c44dff]">
                    Visibility · MID
                  </p>
                  <p className="mt-3 text-6xl font-bold text-white">
                    <ScoreCountUp target={62} />
                    <span className="text-2xl font-normal text-white/40">/100</span>
                  </p>
                  <p className="mt-2 text-sm text-white/65">
                    Mentioned in 4 of 30 answers
                  </p>
                  <AppButtonLink href="#result" size="sm" className="mt-6">
                    Download PDF
                  </AppButtonLink>
                </div>
              </div>
            </div>
          </PreviewScrollReveal>

          <PreviewScrollReveal delayMs={200} className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className={`${ohako.card} border-l-4 border-l-[#c44dff]`}>
              <p className="text-xs font-bold uppercase">Key findings</p>
              <ul className="mt-3 space-y-2 text-sm text-[#0a0a0a]/80">
                <li>Low mention rate on discovery queries.</li>
                <li>Competitors named more often.</li>
              </ul>
            </div>
            <div className={`${ohako.card} border-l-4 border-l-[#ff6b35]`}>
              <p className="text-xs font-bold uppercase">Providers</p>
              <p className="mt-3 text-sm text-[#0a0a0a]/80">
                OpenAI 2/10 · Gemini 1/10 · Perplexity 1/10
              </p>
            </div>
          </PreviewScrollReveal>
        </div>
      </section>
      </div>

      <footer className="border-t border-white/10 bg-[#07091a] px-6 py-10 text-center text-xs text-white/45">
        Inspired by{" "}
        <a href="https://ohako.stream/" className="text-[#c44dff] underline">
          ohako.stream
        </a>{" "}
        . This direction can replace the live homepage and report pages.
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

function LogoMark() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden>
      <path d="M4 16l4-5 3 3 5-7 4 5" fill="none" stroke="#c084fc" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 19h16" stroke="#818cf8" strokeWidth="2.2" strokeLinecap="round" />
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