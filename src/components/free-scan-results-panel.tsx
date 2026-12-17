import Link from "next/link";

import { AppButtonLink } from "@/src/components/brand/app-button";
import { customer } from "@/src/lib/brand/customer-theme";
import type { FreeScanResults } from "@/src/lib/free-scan/free-scan-results";
import { shortMeasurementDisclaimer } from "@/src/lib/research/methodology";

const READINESS_LABELS = {
  low: "Needs attention",
  moderate: "Mixed signals",
  promising: "Early positive signal",
} as const;

export function FreeScanResultsPanel({
  freeScanId,
  businessName,
  websiteUrl,
  industry,
  location,
  serviceFocus,
  status,
  results,
  errorMessage,
}: {
  freeScanId: string;
  businessName: string;
  websiteUrl: string;
  industry: string;
  location: string;
  serviceFocus: string | null;
  status: string;
  results: FreeScanResults | null;
  errorMessage: string | null;
}) {
  if (status === "pending" || status === "running") {
    return (
      <div className={customer.card}>
        <p className="font-semibold text-[#1e1b4b]">Running your free scan…</p>
        <p className={`${customer.muted} mt-1`}>
          Checking {websiteUrl} and sampling a few AI API answers. This usually takes under a
          minute.
        </p>
      </div>
    );
  }

  if (status === "failed") {
    return (
      <div className={customer.cardError}>
        <p className="font-semibold">Free scan could not complete</p>
        <p className="mt-2 text-sm">{errorMessage ?? "Please try again later."}</p>
        <AppButtonLink href="/#free-scan" size="md" className="mt-4">
          Try again
        </AppButtonLink>
      </div>
    );
  }

  if (!results) {
    return null;
  }

  const upgradeHref = `/?${new URLSearchParams({
    upgrade: "1",
    freeScanId,
    businessName,
    website: websiteUrl,
    industry,
    location,
    ...(serviceFocus ? { serviceFocus } : {}),
  }).toString()}#intake`;

  return (
    <div className="space-y-4">
      <div className={customer.card}>
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#6d28d9]">
          AI visibility readiness (sample)
        </p>
        <p className="mt-2 text-2xl font-bold text-[#1e1b4b]">
          {READINESS_LABELS[results.readiness]}
        </p>
        <p className={`${customer.muted} mt-2 text-sm`}>
          {shortMeasurementDisclaimer(results.researchMode === "live")}
        </p>
      </div>

      <ul className={`${customer.card} ${customer.muted} list-inside list-disc space-y-2 text-sm`}>
        {results.findings.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>

      {results.sampleSnippets.length > 0 && (
        <div className={customer.card}>
          <p className={customer.h2}>Sample API snippets</p>
          <ul className="mt-3 space-y-3 text-sm">
            {results.sampleSnippets.map((s) => (
              <li key={`${s.provider}-${s.questionText}`} className="rounded-lg bg-[#f8fafc] p-3">
                <p className="text-[11px] font-bold uppercase text-[#6d28d9]">{s.provider}</p>
                <p className="mt-1 text-xs text-[#64748b]">{s.questionText}</p>
                <p className="mt-2 text-[#0f172a]">{s.excerpt}</p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <UpgradeTeaserCard teaser={results.upgradeTeaser} upgradeHref={upgradeHref} />
    </div>
  );
}

function UpgradeTeaserCard({ teaser, upgradeHref }: { teaser: string; upgradeHref: string }) {
  return (
    <div className="rounded-2xl border-2 border-[#7c3aed] bg-[#f5f3ff] p-5">
      <p className="font-bold text-[#1e1b4b]">What the full report adds</p>
      <p className="mt-2 text-sm text-[#475569]">{teaser}</p>
      <AppButtonLink href={upgradeHref} size="lg" className="mt-4">
        Get full report — £19.99
      </AppButtonLink>
      <p className="mt-3 text-xs text-[#64748b]">
        Paid reports require a free account so you can return to My reports.{" "}
        <Link href="/signup" className="font-semibold text-[#6d28d9] underline">
          Create account
        </Link>
      </p>
    </div>
  );
}