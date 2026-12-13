"use server";

import { revalidatePath } from "next/cache";

import { retryFailedReport } from "@/src/lib/reports/retry-report";

export async function retryReportAction(
  accessToken: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const result = await retryFailedReport(accessToken);
  if (result.ok) {
    revalidatePath(`/reports/${accessToken}`);
  }
  return result;
}