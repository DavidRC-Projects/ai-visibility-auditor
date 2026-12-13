import "server-only";

import { scheduleReportProcessing } from "@/src/lib/pipeline/schedule";
import { createAdminClient } from "@/src/lib/supabase/admin";
import {
  assertReportTransition,
  type ReportStatus,
  timestampFieldForTransition,
} from "./status";

export async function transitionReport(
  reportId: string,
  from: ReportStatus,
  to: ReportStatus,
  extra?: { retry_resume_status?: ReportStatus | null },
): Promise<void> {
  assertReportTransition(from, to);

  const admin = createAdminClient();
  const patch: Record<string, unknown> = { status: to };
  const tsField = timestampFieldForTransition(to);
  if (tsField) {
    patch[tsField] = new Date().toISOString();
  }
  if (extra && "retry_resume_status" in extra) {
    patch.retry_resume_status = extra.retry_resume_status ?? null;
  }

  const { data, error } = await admin
    .from("reports")
    .update(patch)
    .eq("id", reportId)
    .eq("status", from)
    .select("id")
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to update report status: ${error.message}`);
  }
  if (!data) {
    throw new Error(
      `Report ${reportId} was not in expected status ${from} (concurrent update?)`,
    );
  }
}

export async function enqueueReport(reportId: string): Promise<void> {
  await transitionReport(reportId, "paid", "queued");
  await scheduleReportProcessing(reportId);
}