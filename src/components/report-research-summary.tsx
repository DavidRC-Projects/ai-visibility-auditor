import { customer } from "@/src/lib/brand/customer-theme";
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
    <div className={customer.card}>
      <p className={customer.h2}>Research</p>
      <ul className={`${customer.muted} mt-2 list-inside list-disc`}>
        <li>{competitorCount} competitor records</li>
        <li>{questionCount} customer search questions</li>
        <li>
          {providerRunsCompleted} provider runs completed
          {providerRunsFailed > 0 ? ` (${providerRunsFailed} failed)` : ""}
        </li>
      </ul>
      {status === "analysing" && (
        <p className={`${customer.muted} mt-2`}>
          Scoring visibility and preparing your downloadable report…
        </p>
      )}
      {status === "researching" && providerRunsCompleted === 0 && (
        <p className={`${customer.muted} mt-2`}>
          Running search-grounded provider tests…
        </p>
      )}
    </div>
  );
}