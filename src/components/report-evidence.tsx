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
        <div className="rounded-xl border border-zinc-200 bg-white p-4 text-sm dark:border-zinc-800 dark:bg-zinc-950">
          <p className="font-medium text-zinc-900 dark:text-zinc-50">
            Mentions by provider
          </p>
          <ul className="mt-3 space-y-2">
            {providers.map(([provider, stats]) => {
              const rate =
                stats.total > 0
                  ? Math.round((stats.mentions / stats.total) * 100)
                  : 0;
              return (
                <li
                  key={provider}
                  className="flex items-center justify-between gap-3 text-zinc-700 dark:text-zinc-300"
                >
                  <span className="capitalize">{provider}</span>
                  <span className="tabular-nums text-zinc-500">
                    {stats.mentions}/{stats.total} ({rate}%)
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {evidence.questions.length > 0 && (
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm dark:border-zinc-800 dark:bg-zinc-900/50">
          <p className="font-medium text-zinc-900 dark:text-zinc-50">
            Customer questions tested
          </p>
          <ol className="mt-2 list-inside list-decimal space-y-1 text-zinc-600 dark:text-zinc-400">
            {evidence.questions.map((question) => (
              <li key={question}>{question}</li>
            ))}
          </ol>
        </div>
      )}

      {evidence.competitors.length > 0 && (
        <div className="rounded-xl border border-zinc-200 bg-white p-4 text-sm dark:border-zinc-800 dark:bg-zinc-950">
          <p className="font-medium text-zinc-900 dark:text-zinc-50">
            Competitors compared
          </p>
          <ul className="mt-2 space-y-2 text-zinc-600 dark:text-zinc-400">
            {evidence.competitors.map((competitor) => (
              <li key={competitor.name}>
                <span className="font-medium text-zinc-800 dark:text-zinc-200">
                  {competitor.name}
                </span>
                <span className="mt-0.5 block text-xs">{competitor.reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}