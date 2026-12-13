import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";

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
import { ReportMeasurementDisclaimer } from "@/src/components/report-measurement-disclaimer";
import { ReportOpportunityFinderPanel } from "@/src/components/report-opportunity-finder";
import { ReportFixPlanPanel } from "@/src/components/report-fix-plan";
import { getReportEvidence } from "@/src/lib/reports/report-evidence";
import { getReportResults } from "@/src/lib/reports/result-queries";
import { getReportResearchStats } from "@/src/lib/reports/research-stats";
import {
  getPaymentsProvider,
  isStripePaymentsEnabled,
} from "@/src/lib/payments/config";
import { getSessionUser } from "@/src/lib/auth/session";
import { resolveReportAccess } from "@/src/lib/reports/resolve-report-access";
import {
  formatReportExpiry,
  REPORT_RETENTION_DAYS,
} from "@/src/lib/reports/retention";
import { getCheckoutSessionUrl } from "@/src/lib/stripe/session-url";
import { AppButtonAnchor, AppButtonLink } from "@/src/components/brand/app-button";
import { customer } from "@/src/lib/brand/customer-theme";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

type PageProps = {
  params: Promise<{ token: string }>;
};

export default async function ReportStatusPage({ params }: PageProps) {
  const { token } = await params;
  const user = await getSessionUser();
  const access = await resolveReportAccess(token, user);

  if (!access.ok) {
    if (access.reason === "login_required") {
      redirect(`/login?next=${encodeURIComponent(`/reports/${token}`)}`);
    }
    if (access.reason === "expired") {
      return (
        <div className={customer.cardError}>
          <h1 className="text-lg font-bold">Report expired</h1>
          <p className="mt-2 text-sm">
            Reports are removed after {REPORT_RETENTION_DAYS} days. Start a new report from the
            homepage if you need a fresh analysis.
          </p>
          <AppButtonLink href="/#intake" size="md" className="mt-4">
            Start a new report
          </AppButtonLink>
        </div>
      );
    }
    notFound();
  }

  const report = access.report;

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
    <>
      <header className="space-y-3">
        <p className={customer.eyebrow}>Report status</p>
        <h1 className={customer.h1}>{report.businessName}</h1>
        <ReportEmailNotice
          customerEmail={report.customerEmail}
          statusEmailError={report.statusEmailError}
        />
        <p className={customer.muted}>
          Available until {formatReportExpiry(report.expiresAt)}. Download the PDF anytime while
          it is active.
        </p>
      </header>

      {report.status === "pending_payment" && !stripeEnabled && (
        <DevSkipPaymentButton accessToken={token} />
      )}

      {report.status === "pending_payment" && checkoutUrl && (
        <div className={customer.cardSoft}>
          <p className="text-sm">
            Payment is required before we begin your report.
          </p>
          <AppButtonAnchor href={checkoutUrl} size="md" className="mt-3">
            Pay £19.99 securely with Stripe
          </AppButtonAnchor>
        </div>
      )}

      {report.status === "cancelled" && (
        <div className={customer.card}>
          <p className="text-sm text-[#1e1b4b]">
            Checkout expired before payment. No charge was made.
          </p>
          <AppButtonLink href="/#intake" size="md" className="mt-3">
            Submit again
          </AppButtonLink>
        </div>
      )}

      {report.status === "refunded" && (
        <p className={customer.cardSoft}>This report was refunded and is no longer active.</p>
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

      {results && report.status === "completed" && (
        <>
          <ReportMeasurementDisclaimer />
          <ReportOpportunityFinderPanel opportunities={results.opportunities} />
          <ReportFixPlanPanel fixRecommendations={results.fixRecommendations} />
          <ReportResultsPanel
            status={report.status}
            accessToken={token}
            results={results}
          />
        </>
      )}

      {report.status !== "completed" && (
        <ReportResultsPanel
          status={report.status}
          accessToken={token}
          results={results}
        />
      )}

      {results && evidence && (
        <ReportEvidencePanel
          breakdown={results.providerBreakdown}
          evidence={evidence}
        />
      )}

      <ReportStatusPoller status={report.status} />

      <p className={`${customer.muted} text-center text-xs`}>Research: {researchModeLabel}</p>

      <p className="text-center text-sm">
        <Link href="/#intake" className={customer.link}>
          Submit another business
        </Link>
      </p>
    </>
  );
}