import { VisibilityScene } from "@/src/components/brand/visibility-scene";
import { AppButtonLink } from "@/src/components/brand/app-button";
import { customer } from "@/src/lib/brand/customer-theme";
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
    <section className="space-y-5">
      <div className="overflow-hidden rounded-2xl border-2 border-[#1e1b4b] bg-white shadow-[0_20px_60px_rgba(109,40,217,0.12)]">
        <div className="grid bg-[#07091a] text-white sm:grid-cols-2">
          <div className="relative flex items-center justify-center bg-[radial-gradient(circle_at_30%_40%,rgba(99,102,241,0.35),transparent_60%)] p-4">
            <VisibilityScene className="max-w-sm" />
          </div>
          <div className="flex flex-col justify-center p-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#c44dff]">
              Visibility score
            </p>
            <p className="mt-3 text-6xl font-bold tabular-nums">
              {results.visibilityScore}
              <span className="text-2xl font-normal text-white/40">/100</span>
            </p>
            <p className="mt-2 text-sm text-white/65">
              Mentioned in {results.mentionCount} of {results.answerCount} AI provider
              answers tested.
            </p>
            <AppButtonLink href={pdfHref} size="sm" className="mt-6 w-fit">
              Download PDF report
            </AppButtonLink>
          </div>
        </div>
      </div>

      <div className={customer.card}>
        <p className={customer.h2}>Key findings</p>
        <ul className={`${customer.muted} mt-3 list-inside list-disc space-y-1.5`}>
          {results.highlights.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </div>

      <div className={customer.card}>
        <p className={customer.h2}>Recommendations</p>
        <ul className="mt-4 space-y-4">
          {results.recommendations.map((rec) => (
            <li key={rec.title}>
              <p className="font-semibold text-[#1e1b4b]">
                {rec.title}
                <span className="ml-2 text-xs font-normal uppercase tracking-wide text-[#64748b]">
                  {rec.priority}
                </span>
              </p>
              <p className={`${customer.muted} mt-1`}>{rec.detail}</p>
            </li>
          ))}
        </ul>
      </div>

      {statusEmailError ? (
        <p className="text-xs text-[#7c3aed]">
          We could not send the completion email ({statusEmailError}). Use this page to
          download your PDF.
        </p>
      ) : (
        <p className={`${customer.muted} text-xs`}>
          Your completion email was sent if Resend is configured; otherwise use Download PDF
          above.
        </p>
      )}
    </section>
  );
}