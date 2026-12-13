import "server-only";

import { sendReportReadyEmail } from "@/src/lib/email/send-report-ready";
import { transitionReport } from "@/src/lib/reports/enqueue";
import { getReportAccessToken } from "@/src/lib/reports/store-token";
import { createAdminClient } from "@/src/lib/supabase/admin";
import { analyseReport } from "./analyse-report";

/** Scoring + finalize status (PDF is generated on download; no paid storage). */
export async function completeReportAfterAnalysis(
  reportId: string,
): Promise<void> {
  await analyseReport(reportId);

  const admin = createAdminClient();
  const { data: report } = await admin
    .from("reports")
    .select("status, customer_email, businesses ( name )")
    .eq("id", reportId)
    .single();

  const status = report?.status;
  if (status === "analysing") {
    await transitionReport(reportId, "analysing", "generating_pdf");
  }

  const { data: afterGen } = await admin
    .from("reports")
    .select("status")
    .eq("id", reportId)
    .single();

  if (afterGen?.status === "generating_pdf") {
    await transitionReport(reportId, "generating_pdf", "completed");
  }

  const business = Array.isArray(report?.businesses)
    ? report?.businesses[0]
    : report?.businesses;
  const token = await getReportAccessToken(reportId);

  if (report?.customer_email && token && business?.name) {
    await sendReportReadyEmail({
      reportId,
      to: report.customer_email,
      accessToken: token,
      businessName: business.name,
    });
  }
}