import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { DevRetryReportButton } from "@/app/components/dev-retry-report-button";
import { DevSkipPaymentButton } from "@/app/components/dev-skip-payment-button";
import { ReportStatusPoller } from "@/src/components/report-status-poller";
import { ReportResearchSummary } from "@/src/components/report-research-summary";
import { ReportStatusTracker } from "@/src/components/report-status-tracker";
import { ReportEmailNotice } from "@/src/components/report-email-notice";
import { ReportCoverageNotice } from "@/src/components/report-coverage-notice";
import { ReportEvidencePanel } from "@/src/components/report-evidence";
import { getResearchModeLabel } from "@/src/lib/research/research-mode-label";
import { ReportResultsPanel } from "@/src/components/report-results-panel";
import { getReportEvidence } from "@/src/lib/reports/report-evidence";
import { getReportResults } from "@/src/lib/reports/result-queries";
import { getReportResearchStats } from "@/src/lib/reports/research-stats";
import {
  getPaymentsProvider,
  isStripePaymentsEnabled,
} from "@/src/lib/payments/config";
import { getReportByAccessToken } from "@/src/lib/reports/queries";
import { getCheckoutSessionUrl } from "@/src/lib/stripe/session-url";

export const instant = false;

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ token: string }>;
};

export default async function ReportStatusPage({ params }: PageProps) {
  const { token } = await params;
  const report = await getReportByAccessToken(token);

  if (!report) {
    notFound();
  }

  const researchStats = await getReportResearchStats(report.id);
  const results =
    report.status === "completed" || report.status === "generating_pdf"
      ? await getReportResults(report.id)
      : null;
  const evidence =
    report.status === "completed"
      ? await getReportEvidence(report.id)
      : null;

  const researchModeLabel = getResearchModeLabel();
  const stripeEnabled = isStripePaymentsEnabled();
  const paymentsNone = getPaymentsProvider() === "none";
  let checkoutUrl: string | null = null;
  if (
    stripeEnabled &&
    report.status === "pending_payment" &&
    report.stripeCheckoutSessionId
  ) {
    checkoutUrl = await getCheckoutSessionUrl(report.stripeCheckoutSessionId);
  }

  return (
    <div className="mx-auto flex min-h-full w-full max-w-lg flex-col gap-8 px-6 py-16">
      <header className="space-y-2">
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          AI Search Visibility Report
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {report.businessName}
        </h1>
        <ReportEmailNotice
          customerEmail={report.customerEmail}
          statusEmailError={report.statusEmailError}
        />
      </header>

      {report.status === "pending_payment" && !stripeEnabled && (
        <DevSkipPaymentButton accessToken={token} />
      )}

      {report.status === "pending_payment" && checkoutUrl && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/40">
          <p className="text-sm text-amber-900 dark:text-amber-100">
            Payment is required before we begin your report.
          </p>
          <a
            href={checkoutUrl}
            className="mt-3 inline-flex h-11 items-center justify-center rounded-full bg-zinc-900 px-6 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            Pay £9.99 securely with Stripe
          </a>
        </div>
      )}

      {report.status === "cancelled" && (
        <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm dark:border-zinc-800 dark:bg-zinc-900/50">
          <p className="text-zinc-800 dark:text-zinc-200">
            Checkout expired before payment. No charge was made.
          </p>
          <Link
            href="/"
            className="mt-3 inline-flex h-11 items-center justify-center rounded-full bg-zinc-900 px-6 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
          >
            Submit again
          </Link>
        </div>
      )}

      {report.status === "refunded" && (
        <p className="rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-700 dark:border-zinc-800 dark:bg-zinc-900/50 dark:text-zinc-300">
          This report was refunded and is no longer active.
        </p>
      )}

      {report.status === "failed" && paymentsNone && (
        <DevRetryReportButton accessToken={token} />
      )}

      <ReportCoverageNotice coverage={report.coverage} />

      <ReportStatusTracker status={report.status} />

      <ReportResearchSummary
        status={report.status}
        competitorCount={researchStats.competitorCount}
        questionCount={researchStats.questionCount}
        providerRunsCompleted={researchStats.providerRunsCompleted}
        providerRunsFailed={researchStats.providerRunsFailed}
      />

      <ReportResultsPanel
        status={report.status}
        accessToken={token}
        results={results}
        statusEmailError={report.statusEmailError}
      />

      {results && evidence && (
        <ReportEvidencePanel
          breakdown={results.providerBreakdown}
          evidence={evidence}
        />
      )}

      <ReportStatusPoller status={report.status} />

      <p className="text-center text-xs text-zinc-500 dark:text-zinc-400">
        Research: {researchModeLabel}
      </p>

      <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
        <Link href="/" className="underline underline-offset-2">
          Submit another business
        </Link>
      </p>
    </div>
  );
}