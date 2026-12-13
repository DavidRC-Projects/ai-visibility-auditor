import "server-only";

import { hashReportAccessToken } from "@/src/lib/reports/access-token";
import { enqueueReport, transitionReport } from "@/src/lib/reports/enqueue";
import { createAdminClient } from "@/src/lib/supabase/admin";
import { getPaymentsProvider } from "./config";

export async function skipPaymentAndStartReport(
  accessToken: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (getPaymentsProvider() !== "none") {
    return { ok: false, message: "Payment skip is not enabled." };
  }

  const admin = createAdminClient();
  const hash = hashReportAccessToken(accessToken);

  const { data: report, error } = await admin
    .from("reports")
    .select("id, status, stripe_checkout_session_id")
    .eq("access_token_hash", hash)
    .maybeSingle();

  if (error || !report) {
    return { ok: false, message: "Report not found." };
  }

  if (report.status !== "pending_payment") {
    return { ok: true };
  }

  await transitionReport(report.id, "pending_payment", "paid");

  await admin
    .from("payments")
    .update({ status: "paid" })
    .eq("report_id", report.id);

  await enqueueReport(report.id);

  return { ok: true };
}