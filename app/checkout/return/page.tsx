import Link from "next/link";
import { notFound } from "next/navigation";

import { AppButtonLink } from "@/src/components/brand/app-button";
import { ReportStatusPoller } from "@/src/components/report-status-poller";
import { ReportStatusTracker } from "@/src/components/report-status-tracker";
import { customer } from "@/src/lib/brand/customer-theme";
import { getReportByCheckoutSessionId } from "@/src/lib/reports/queries";

export const instant = false;

type PageProps = {
  searchParams: Promise<{ session_id?: string }>;
};

export default async function CheckoutReturnPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const sessionId = params.session_id;

  if (!sessionId) {
    notFound();
  }

  const report = await getReportByCheckoutSessionId(sessionId);

  if (!report) {
    notFound();
  }

  const statusHref =
    report.statusToken != null ? `/reports/${report.statusToken}` : null;

  return (
    <>
      <header className="space-y-2">
        <p className={customer.eyebrow}>Payment received</p>
        <h1 className={customer.h1}>{report.businessName}</h1>
        {report.status === "pending_payment" ? (
          <p className={customer.muted}>
            We are confirming your payment. This page will update in a moment — you can
            also use the private link we email you.
          </p>
        ) : (
          <p className={customer.muted}>
            We have started work on your report. You can close this tab; we will email you
            when the PDF is ready.
          </p>
        )}
      </header>

      <ReportStatusTracker status={report.status} />

      {report.status === "pending_payment" && (
        <ReportStatusPoller status={report.status} />
      )}

      {statusHref && (
        <div className={customer.card}>
          <p className={customer.muted}>Bookmark your private status page:</p>
          <AppButtonLink href={statusHref} size="md" className="mt-3">
            View report progress
          </AppButtonLink>
        </div>
      )}

      <p className="text-center text-sm">
        <Link href="/design-preview" className={customer.link}>
          Back to home
        </Link>
      </p>
    </>
  );
}