import { customer } from "@/src/lib/brand/customer-theme";
import type { ProviderBreakdown } from "@/src/lib/analysis/score-report";
import type { ReportEvidence } from "@/src/lib/reports/report-evidence";

export function ReportEvidencePanel({
  breakdown,
  evidence,
}: {
  breakdown: ProviderBreakdown;
  evidence: ReportEvidence;
}) {
  const providers = Object.entries(breakdown);

  return (
    <div className="space-y-4">
      {providers.length > 0 && (
        <div className={customer.card}>
          <p className={customer.h2}>Mentions by provider</p>
          <ul className={`${customer.muted} mt-3 space-y-2`}>
            {providers.map(([provider, stats]) => {
              const rate =
                stats.total > 0
                  ? Math.round((stats.mentions / stats.total) * 100)
                  : 0;
              return (
                <li
                  key={provider}
                  className="flex items-center justify-between gap-3"
                >
                  <span className="capitalize font-medium text-[#1e1b4b]">{provider}</span>
                  <span className="tabular-nums">
                    {stats.mentions}/{stats.total} ({rate}%)
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {evidence.questions.length > 0 && (
        <div className={customer.card}>
          <p className={customer.h2}>Customer questions tested</p>
          <ol className={`${customer.muted} mt-2 list-inside list-decimal space-y-1`}>
            {evidence.questions.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ol>
        </div>
      )}

      {evidence.competitors.length > 0 && (
        <div className={customer.card}>
          <p className={customer.h2}>Competitors compared</p>
          <ul className={`${customer.muted} mt-2 space-y-2`}>
            {evidence.competitors.map((competitor) => (
              <li key={competitor.name}>
                <span className="font-semibold text-[#1e1b4b]">{competitor.name}</span>
                <span className="mt-0.5 block text-xs">{competitor.reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}