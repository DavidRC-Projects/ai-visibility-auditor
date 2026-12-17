import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FreeScanResultsPanel } from "@/src/components/free-scan-results-panel";
import { ReportMeasurementDisclaimer } from "@/src/components/report-measurement-disclaimer";
import { FreeScanStatusPoller } from "@/src/components/free-scan-status-poller";
import { customer } from "@/src/lib/brand/customer-theme";
import { loadFreeScanByToken } from "@/src/lib/free-scan/queries";
import type { FreeScanResults } from "@/src/lib/free-scan/free-scan-results";
import { CustomerAppLayout } from "@/src/components/brand/customer-app-layout";

export const instant = false;

export const metadata: Metadata = {
  robots: { index: false, follow: false },
  title: "Free AI visibility scan",
};

type PageProps = {
  params: Promise<{ token: string }>;
};

export default async function FreeScanPage({ params }: PageProps) {
  const { token } = await params;
  const row = await loadFreeScanByToken(token);
  if (!row) {
    notFound();
  }

  if (new Date(row.expires_at).getTime() < Date.now()) {
    return (
      <CustomerAppLayout>
        <div className={customer.cardError}>
          <h1 className="text-lg font-bold">Scan link expired</h1>
          <p className="mt-2 text-sm">Start a new free scan from the homepage.</p>
        </div>
      </CustomerAppLayout>
    );
  }

  const results = row.results as FreeScanResults | null;
  const showPoller = row.status === "pending" || row.status === "running";

  return (
    <CustomerAppLayout>
      {showPoller && <FreeScanStatusPoller token={token} />}
      <header className="space-y-2">
        <p className={customer.eyebrow}>Free scan</p>
        <h1 className={customer.h1}>{row.business_name}</h1>
        <p className={customer.muted}>{row.website_url}</p>
      </header>
      <div className="mt-6 space-y-4">
        <ReportMeasurementDisclaimer />
        <FreeScanResultsPanel
          freeScanId={row.id}
          businessName={row.business_name}
          websiteUrl={row.website_url}
          industry={row.industry}
          location={row.location}
          serviceFocus={row.service_focus}
          status={row.status}
          results={results}
          errorMessage={row.error_message}
        />
      </div>
    </CustomerAppLayout>
  );
}