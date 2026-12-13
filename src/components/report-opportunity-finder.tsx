"use client";

import { useState } from "react";

import { customer } from "@/src/lib/brand/customer-theme";
import type { OpportunityBand, OpportunityFinding } from "@/src/lib/analysis/opportunities-types";

function bandLabel(band: OpportunityBand): string {
  switch (band) {
    case "missing":
      return "Missing";
    case "weak_visibility":
      return "Weak visibility";
    case "opportunity":
      return "Opportunity";
  }
}

function bandStyles(band: OpportunityBand): string {
  switch (band) {
    case "missing":
      return "border-red-200 bg-red-50 text-red-900";
    case "weak_visibility":
      return "border-amber-200 bg-amber-50 text-amber-950";
    case "opportunity":
      return "border-[#c4b5fd] bg-[#f5f3ff] text-[#1e1b4b]";
  }
}

function summaryLine(opp: OpportunityFinding): string {
  if (opp.band === "missing") {
    return `Competitors appeared in ${opp.competitorAnswerCount} of ${opp.totalAnswers} provider answers tested. Your business appeared in ${opp.businessMentions}.`;
  }
  if (opp.band === "weak_visibility") {
    return `Your business appeared in ${opp.businessMentions} of ${opp.totalAnswers} provider answers tested. Competitors appeared more often (${opp.competitorAnswerCount} answers).`;
  }
  return `No consistent recommendation for your business across the ${opp.totalAnswers} provider answers tested for this question.`;
}

export function ReportOpportunityFinderPanel({
  opportunities,
}: {
  opportunities: OpportunityFinding[];
}) {
  const [openId, setOpenId] = useState<string | null>(
    opportunities[0]?.id ?? null,
  );

  if (opportunities.length === 0) {
    return (
      <div className={customer.card}>
        <p className={customer.h2}>Missed AI opportunities</p>
        <p className={`${customer.muted} mt-2`}>
          No meaningful visibility gaps were found in the tested questions—your
          business appeared consistently where we expected.
        </p>
      </div>
    );
  }

  return (
    <section className="space-y-4">
      <div>
        <p className={customer.eyebrow}>Customer opportunity finder</p>
        <h2 className={`${customer.h1} mt-2`}>Missed AI opportunities</h2>
        <p className={`${customer.muted} mt-2`}>
          Where potential customers ask AI for help, these are the queries where
          competitors showed up more clearly than you in our tests.
        </p>
      </div>

      <ul className="space-y-3">
        {opportunities.map((opp) => {
          const expanded = openId === opp.id;
          return (
            <li
              key={opp.id}
              className={`rounded-2xl border p-5 shadow-sm ${bandStyles(opp.band)}`}
            >
              <button
                type="button"
                className="flex w-full flex-col gap-2 text-left"
                onClick={() => setOpenId(expanded ? null : opp.id)}
                aria-expanded={expanded}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-white/70 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide">
                    {bandLabel(opp.band)}
                  </span>
                  <span className="text-xs font-medium opacity-80">
                    {opp.customerIntentLabel}
                  </span>
                </div>
                <p className="text-lg font-bold">{opp.questionText}</p>
                <p className="text-sm opacity-90">{summaryLine(opp)}</p>
              </button>

              {expanded ? (
                <div className="mt-4 space-y-4 border-t border-black/10 pt-4 text-sm text-[#1e1b4b]">
                  {opp.providersRecommendingCompetitors.length > 0 && (
                    <div>
                      <p className="font-semibold">Providers mentioning competitors</p>
                      <ul className="mt-2 space-y-1.5">
                        {opp.providersRecommendingCompetitors.map((row) => (
                          <li key={row.provider}>
                            <span className="capitalize font-medium">{row.provider}</span>
                            {": "}
                            {row.competitors.join(", ")}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div>
                    <p className="font-semibold">Supporting answers</p>
                    <ul className="mt-2 space-y-3">
                      {opp.evidence.map((ev) => (
                        <li
                          key={`${opp.id}-${ev.provider}`}
                          className="rounded-xl bg-white/60 p-3"
                        >
                          <p className="text-xs font-bold uppercase tracking-wide text-[#6d28d9]">
                            {ev.provider}
                            {ev.businessMentioned ? " · you mentioned" : ""}
                          </p>
                          <p className="mt-1 text-[#334155]">{ev.excerpt}</p>
                          {ev.citations.length > 0 && (
                            <ul className="mt-2 text-xs text-[#64748b]">
                              {ev.citations.map((c, i) => (
                                <li key={i}>
                                  {c.title ?? c.url ?? "Source"}
                                  {c.excerpt ? ` — ${c.excerpt}` : ""}
                                </li>
                              ))}
                            </ul>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}