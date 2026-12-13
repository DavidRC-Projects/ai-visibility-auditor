import type { ReportCoverage } from "@/src/lib/reports/status";

export function ReportCoverageNotice({
  coverage,
}: {
  coverage: ReportCoverage | null;
}) {
  if (coverage !== "partial") {
    return null;
  }

  return (
    <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
      Some provider tests did not complete. Scores reflect available answers
      only — check provider API keys and run again with live research enabled.
    </div>
  );
}