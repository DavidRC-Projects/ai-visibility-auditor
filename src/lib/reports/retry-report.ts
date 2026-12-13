import "server-only";

import { scheduleReportProcessing } from "@/src/lib/pipeline/schedule";
import { hashReportAccessToken } from "./access-token";
import { transitionReport } from "./enqueue";
import { createAdminClient } from "@/src/lib/supabase/admin";
import { getPaymentsProvider } from "@/src/lib/payments/config";

export async function retryFailedReport(
  accessToken: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  if (getPaymentsProvider() !== "none") {
    return { ok: false, message: "Retry is only available in local dev mode." };
  }

  const admin = createAdminClient();
  const hash = hashReportAccessToken(accessToken);

  const { data: report, error } = await admin
    .from("reports")
    .select("id, status")
    .eq("access_token_hash", hash)
    .maybeSingle();

  if (error || !report) {
    return { ok: false, message: "Report not found." };
  }

  if (report.status !== "failed") {
    return { ok: false, message: "Only failed reports can be retried." };
  }

  await transitionReport(report.id, "failed", "queued");
  await scheduleReportProcessing(report.id);

  return { ok: true };
}