import type { ReportStatus } from "@/src/lib/reports/status";

export function ReportResearchSummary({
  status,
  competitorCount,
  questionCount,
  providerRunsCompleted,
  providerRunsFailed,
}: {
  status: ReportStatus;
  competitorCount: number;
  questionCount: number;
  providerRunsCompleted: number;
  providerRunsFailed: number;
}) {
  if (
    status !== "researching" &&
    status !== "analysing" &&
    status !== "generating_pdf" &&
    status !== "completed"
  ) {
    return null;
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm dark:border-zinc-800 dark:bg-zinc-900/50">
      <p className="font-medium text-zinc-900 dark:text-zinc-50">Research</p>
      <ul className="mt-2 list-inside list-disc text-zinc-600 dark:text-zinc-400">
        <li>{competitorCount} competitor records</li>
        <li>{questionCount} customer search questions</li>
        <li>
          {providerRunsCompleted} provider runs completed
          {providerRunsFailed > 0 ? ` (${providerRunsFailed} failed)` : ""}
        </li>
      </ul>
      {status === "analysing" && (
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Scoring visibility and preparing your downloadable report…
        </p>
      )}
      {status === "researching" && providerRunsCompleted === 0 && (
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Running search-grounded provider tests…
        </p>
      )}
    </div>
  );
}