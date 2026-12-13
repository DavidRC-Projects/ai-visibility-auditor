import Link from "next/link";
import { notFound } from "next/navigation";

import { ReportStatusPoller } from "@/src/components/report-status-poller";
import { ReportStatusTracker } from "@/src/components/report-status-tracker";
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
    report.statusToken != null
      ? `/reports/${report.statusToken}`
      : null;

  return (
    <div className="mx-auto flex min-h-full w-full max-w-lg flex-col gap-8 px-6 py-16">
      <header className="space-y-2">
        <p className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
          Payment received
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          {report.businessName}
        </h1>
        {report.status === "pending_payment" ? (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            We are confirming your payment. This page will update in a moment —
            you can also use the private link we email you.
          </p>
        ) : (
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            We have started work on your report. You can close this tab; we will
            email you when the PDF is ready.
          </p>
        )}
      </header>

      <ReportStatusTracker status={report.status} />

      {report.status === "pending_payment" && (
        <ReportStatusPoller status={report.status} />
      )}

      {statusHref && (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Bookmark your private status page:{" "}
          <Link href={statusHref} className="font-medium underline underline-offset-2">
            View report progress
          </Link>
        </p>
      )}

      <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
        <Link href="/" className="underline underline-offset-2">
          Home
        </Link>
      </p>
    </div>
  );
}