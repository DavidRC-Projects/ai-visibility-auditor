import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";

import { CustomerAppLayout } from "@/src/components/brand/customer-app-layout";
import { AppButtonLink } from "@/src/components/brand/app-button";
import { getSessionUser } from "@/src/lib/auth/session";
import { customer } from "@/src/lib/brand/customer-theme";
import { pageTitle } from "@/src/lib/brand/product";
import { getReportAccessToken } from "@/src/lib/reports/store-token";
import {
  formatReportExpiry,
  isReportExpired,
  REPORT_RETENTION_DAYS,
} from "@/src/lib/reports/retention";
import { createClient } from "@/src/lib/supabase/server";
import type { ReportStatus } from "@/src/lib/reports/status";

export const instant = false;

export const metadata: Metadata = {
  title: pageTitle("Your reports"),
  robots: { index: false, follow: false },
};

function statusLabel(status: ReportStatus): string {
  if (status === "completed") return "Ready";
  if (status === "failed") return "Failed";
  if (status === "pending_payment") return "Awaiting payment";
  return "In progress";
}

export default async function AccountReportsPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent("/account/reports")}`);
  }

  const supabase = await createClient();
  const { data: rows, error } = await supabase
    .from("reports")
    .select(
      `
      id,
      status,
      created_at,
      expires_at,
      businesses ( name )
    `,
    )
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error(error.message);
  }

  const reports = await Promise.all(
    (rows ?? []).map(async (row) => {
      const businessRow = row.businesses as
        | { name: string }
        | { name: string }[]
        | null;
      const businessName = Array.isArray(businessRow)
        ? (businessRow[0]?.name ?? "Report")
        : (businessRow?.name ?? "Report");
      const token = await getReportAccessToken(row.id);
      return {
        id: row.id,
        status: row.status as ReportStatus,
        businessName,
        createdAt: row.created_at,
        expiresAt: row.expires_at,
        token,
      };
    }),
  );

  return (
    <CustomerAppLayout>
      <div className="flex flex-col gap-2 text-center">
        <h1 className="text-2xl font-bold text-[#0f172a]">Your reports</h1>
        <p className={customer.muted}>
          Signed in as {user.email}. Reports are kept for {REPORT_RETENTION_DAYS} days, then
          deleted automatically.
        </p>
      </div>

      {reports.length === 0 ? (
        <div className={`${customer.card} text-center`}>
          <p className="text-[#1e1b4b]">No reports yet.</p>
          <AppButtonLink href="/#intake" className="mt-4">
            Start a report
          </AppButtonLink>
        </div>
      ) : (
        <ul className="flex flex-col gap-3">
          {reports.map((report) => {
            const expired = isReportExpired(report.expiresAt);
            const href =
              report.token && !expired
                ? `/reports/${report.token}`
                : null;
            return (
              <li
                key={report.id}
                className={`${customer.card} flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between`}
              >
                <div>
                  <p className="font-semibold text-[#1e1b4b]">{report.businessName}</p>
                  <p className={`text-sm ${customer.muted}`}>
                    {statusLabel(report.status)}
                    {expired
                      ? " · Expired"
                      : ` · Available until ${formatReportExpiry(report.expiresAt)}`}
                  </p>
                </div>
                {href ? (
                  <Link
                    href={href}
                    className="text-sm font-semibold text-[#6d28d9] hover:underline"
                  >
                    Open report
                  </Link>
                ) : (
                  <span className={`text-sm ${customer.muted}`}>No longer available</span>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </CustomerAppLayout>
  );
}