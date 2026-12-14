import { VisibilityScene } from "@/src/components/brand/visibility-scene";
import { AppButtonLink } from "@/src/components/brand/app-button";
import { customer } from "@/src/lib/brand/customer-theme";
import type { ReportResultsView } from "@/src/lib/reports/result-queries";
import type { ReportStatus } from "@/src/lib/reports/status";

export function ReportResultsPanel({
  status,
  accessToken,
  results,
}: {
  status: ReportStatus;
  accessToken: string;
  results: ReportResultsView | null;
  statusEmailError?: string | null;
}) {
  if (status !== "completed" || !results) {
    if (status === "generating_pdf") {
      return (
        <div className={customer.card}>
          <p className="font-semibold text-[#1e1b4b]">Finalising your report…</p>
          <p className={`${customer.muted} mt-1`}>Your PDF will be ready in a moment.</p>
        </div>
      );
    }
    return null;
  }

  const pdfHref = `/api/reports/${accessToken}/pdf`;

  return (
    <section className="space-y-4">
      <div className="overflow-hidden rounded-2xl border border-[#ddd6fe] bg-white shadow-sm">
        <div className="grid sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="flex items-center gap-4 p-5">
            <div className="hidden w-24 shrink-0 sm:block">
              <VisibilityScene className="max-w-[96px]" />
            </div>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#6d28d9]">
                Opportunity summary
              </p>
              <p className={`${customer.muted} mt-1 text-sm`}>
                Mentioned in {results.mentionCount} of {results.answerCount} OpenAI and Gemini API
                answers across all tested questions. See Opportunity Finder below for where
                competitors appeared instead.
              </p>
              <p className="mt-3 text-sm text-[#64748b]">
                Composite score (secondary):{" "}
                <span className="font-bold tabular-nums text-[#1e1b4b]">
                  {results.visibilityScore}/100
                </span>{" "}
                — sample-size summary only, not a guarantee of future recommendations.
              </p>
            </div>
          </div>
          <div className="border-t border-[#eee] p-5 sm:border-l sm:border-t-0">
            <AppButtonLink href={pdfHref} size="sm">
              Download PDF report
            </AppButtonLink>
          </div>
        </div>
      </div>

      {results.highlights.length > 0 && (
        <div className={customer.card}>
          <p className={customer.h2}>Score context</p>
          <ul className={`${customer.muted} mt-3 list-inside list-disc space-y-1.5`}>
            {results.highlights.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}