import Link from "next/link";

import type { ReportResultsView } from "@/src/lib/reports/result-queries";
import type { ReportStatus } from "@/src/lib/reports/status";

export function ReportResultsPanel({
  status,
  accessToken,
  results,
  statusEmailError,
}: {
  status: ReportStatus;
  accessToken: string;
  results: ReportResultsView | null;
  statusEmailError: string | null;
}) {
  if (status !== "completed" || !results) {
    if (status === "generating_pdf") {
      return (
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm dark:border-zinc-800 dark:bg-zinc-900/50">
          <p className="font-medium text-zinc-900 dark:text-zinc-50">
            Finalising your report…
          </p>
        </div>
      );
    }
    return null;
  }

  const pdfHref = `/api/reports/${accessToken}/pdf`;

  return (
    <section className="space-y-4">
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900 dark:bg-emerald-950/30">
        <p className="text-sm font-medium text-emerald-800 dark:text-emerald-200">
          Visibility score
        </p>
        <p className="mt-1 text-4xl font-semibold tabular-nums text-emerald-950 dark:text-emerald-50">
          {results.visibilityScore}
          <span className="text-lg font-normal text-emerald-700 dark:text-emerald-300">
            /100
          </span>
        </p>
        <p className="mt-2 text-sm text-emerald-900/80 dark:text-emerald-100/80">
          Mentioned in {results.mentionCount} of {results.answerCount} AI
          provider answers tested.
        </p>
        <Link
          href={pdfHref}
          className="mt-4 inline-flex h-11 items-center justify-center rounded-full bg-emerald-900 px-6 text-sm font-medium text-white hover:bg-emerald-800 dark:bg-emerald-100 dark:text-emerald-950 dark:hover:bg-white"
        >
          Download PDF report
        </Link>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm dark:border-zinc-800 dark:bg-zinc-900/50">
        <p className="font-medium text-zinc-900 dark:text-zinc-50">
          Key findings
        </p>
        <ul className="mt-2 list-inside list-disc space-y-1 text-zinc-600 dark:text-zinc-400">
          {results.highlights.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>

      <div className="rounded-xl border border-zinc-200 bg-white p-4 text-sm dark:border-zinc-800 dark:bg-zinc-950">
        <p className="font-medium text-zinc-900 dark:text-zinc-50">
          Recommendations
        </p>
        <ul className="mt-3 space-y-3">
          {results.recommendations.map((rec) => (
            <li key={rec.title}>
              <p className="font-medium text-zinc-800 dark:text-zinc-200">
                {rec.title}
                <span className="ml-2 text-xs font-normal uppercase tracking-wide text-zinc-500">
                  {rec.priority}
                </span>
              </p>
              <p className="mt-1 text-zinc-600 dark:text-zinc-400">
                {rec.detail}
              </p>
            </li>
          ))}
        </ul>
      </div>

      {statusEmailError && (
        <p className="text-xs text-amber-700 dark:text-amber-400">
          We could not send the completion email ({statusEmailError}). Use this
          page to download your PDF.
        </p>
      )}
      {!statusEmailError && (
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          Your completion email was sent if Resend is configured; otherwise use
          Download PDF above.
        </p>
      )}
    </section>
  );
}