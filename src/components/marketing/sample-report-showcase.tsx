"use client";

import { useId, useState, type HTMLAttributes } from "react";

import { AppButtonLink } from "@/src/components/brand/app-button";
import { PreviewScrollReveal } from "@/src/components/brand/preview-scroll-reveal";
import { ScoreCountUp } from "@/src/components/brand/score-count-up";
import { ReportFixPlanPanel } from "@/src/components/report-fix-plan";
import { ReportMeasurementDisclaimer } from "@/src/components/report-measurement-disclaimer";
import { ReportOpportunityFinderPanel } from "@/src/components/report-opportunity-finder";
import { ohako } from "@/src/lib/brand/ohako-styles";
import { sampleReportDemo } from "@/src/lib/marketing/sample-report-fixture";

import { TransparencySectionShell } from "./transparency-section-shell";

const TABS = [
  { id: "opportunities", label: "Opportunities" },
  { id: "evidence", label: "Evidence" },
  { id: "fixplan", label: "Fix plan" },
  { id: "score", label: "Score" },
] as const;

type TabId = (typeof TABS)[number]["id"];

function TabPanel({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={className} {...rest} />;
}

export function SampleReportShowcase() {
  const baseId = useId();
  const [tab, setTab] = useState<TabId>("opportunities");
  const { businessName, visibilityScore, opportunities, fixRecommendations } = sampleReportDemo;

  return (
    <TransparencySectionShell id="result" className="border-t border-[#c4b5fd]/30">
      <PreviewScrollReveal>
        <p className={`${ohako.sectionLabel} text-[#ff6b35]`}>Sample report</p>
        <h2 className="mt-2 text-3xl font-extrabold text-[#1e1b4b] sm:text-4xl">{businessName}</h2>
        <p className="mt-2 text-sm text-[#64748b]">
          Fictional business — illustrative data. This is the same UI you get on a paid report.
        </p>
      </PreviewScrollReveal>

      <PreviewScrollReveal delayMs={80} className="mt-8">
        <div
          className="flex flex-wrap gap-2 rounded-2xl border border-[#0a0a0a]/10 bg-white/90 p-2"
          role="tablist"
          aria-label="Report sections"
        >
          {TABS.map((t) => {
            const selected = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`${baseId}-${t.id}`}
                aria-selected={selected}
                aria-controls={`${baseId}-panel-${t.id}`}
                className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                  selected
                    ? "bg-[#1e1b4b] text-white"
                    : "bg-transparent text-[#64748b] hover:bg-[#f5f3ff]"
                }`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </PreviewScrollReveal>

      <PreviewScrollReveal delayMs={120} className="mt-6">
        <TabPanel
          id={`${baseId}-panel-opportunities`}
          role="tabpanel"
          aria-labelledby={`${baseId}-opportunities`}
          hidden={tab !== "opportunities"}
          className="rounded-3xl bg-white p-6 shadow-lg sm:p-8"
        >
          <ReportOpportunityFinderPanel opportunities={opportunities} />
        </TabPanel>
        <TabPanel
          id={`${baseId}-panel-evidence`}
          role="tabpanel"
          aria-labelledby={`${baseId}-evidence`}
          hidden={tab !== "evidence"}
          className="space-y-4 rounded-3xl bg-white p-6 shadow-lg sm:p-8"
        >
          <p className="text-sm text-[#64748b]">
            Expand any opportunity in the full report for provider excerpts like these.
          </p>
          <ul className="space-y-4">
            {opportunities.map((opp) =>
              opp.evidence.map((ev) => (
                <li
                  key={`${opp.id}-${ev.provider}`}
                  className="rounded-2xl border border-[#e2e8f0] p-4"
                >
                  <p className="text-xs font-bold uppercase text-[#6d28d9]">
                    {opp.questionText} · {ev.provider}
                  </p>
                  <p className="mt-2 text-sm text-[#334155]">{ev.excerpt}</p>
                </li>
              )),
            )}
          </ul>
        </TabPanel>
        <TabPanel
          id={`${baseId}-panel-fixplan`}
          role="tabpanel"
          aria-labelledby={`${baseId}-fixplan`}
          hidden={tab !== "fixplan"}
          className="rounded-3xl bg-white p-6 shadow-lg sm:p-8"
        >
          <ReportFixPlanPanel fixRecommendations={fixRecommendations} />
        </TabPanel>
        <TabPanel
          id={`${baseId}-panel-score`}
          role="tabpanel"
          aria-labelledby={`${baseId}-score`}
          hidden={tab !== "score"}
          className="space-y-6"
        >
          <div className={`${ohako.resultCard} overflow-visible border-2 border-[#0a0a0a] p-5`}>
            <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#6d28d9]">
              Visibility score
            </p>
            <p className="mt-2 text-4xl font-bold text-[#1e1b4b]">
              <ScoreCountUp target={visibilityScore} />
              <span className="text-lg font-normal text-[#94a3b8]">/100</span>
            </p>
            <p className="mt-3 text-sm text-[#64748b]">
              A summary hint—not a guarantee. Read opportunities and fixes for the real story.
            </p>
            <AppButtonLink href="#intake" size="sm" className="mt-4">
              Get your full report
            </AppButtonLink>
          </div>
          <button
            type="button"
            disabled
            className="cursor-not-allowed rounded-lg border border-dashed border-[#94a3b8] px-4 py-2 text-xs font-semibold uppercase tracking-wide text-[#94a3b8]"
          >
            Download PDF — demo only
          </button>
        </TabPanel>
        <div className="mt-6">
          <ReportMeasurementDisclaimer />
        </div>
      </PreviewScrollReveal>
    </TransparencySectionShell>
  );
}