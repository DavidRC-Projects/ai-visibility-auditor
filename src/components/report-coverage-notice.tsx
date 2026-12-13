import { customer } from "@/src/lib/brand/customer-theme";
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
    <div className={customer.cardWarn}>
      Some provider tests did not complete. Scores reflect available answers
      only — check provider API keys and run again with live research enabled.
    </div>
  );
}