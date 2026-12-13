import "server-only";

import { createAdminClient } from "@/src/lib/supabase/admin";
import { hashReportAccessToken } from "./access-token";

export async function persistReportAccessToken(
  reportId: string,
  token: string,
): Promise<void> {
  const admin = createAdminClient();
  const hash = hashReportAccessToken(token);

  const { error: reportError } = await admin
    .from("reports")
    .update({ access_token_hash: hash })
    .eq("id", reportId);

  if (reportError) {
    throw new Error(`Failed to update access token hash: ${reportError.message}`);
  }

  const { error: tokenError } = await admin.from("report_status_tokens").upsert(
    { report_id: reportId, token },
    { onConflict: "report_id" },
  );

  if (tokenError) {
    throw new Error(`Failed to store status token: ${tokenError.message}`);
  }
}

export async function getReportAccessToken(
  reportId: string,
): Promise<string | null> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("report_status_tokens")
    .select("token")
    .eq("report_id", reportId)
    .maybeSingle();

  if (error) {
    throw new Error(`Failed to load status token: ${error.message}`);
  }
  return data?.token ?? null;
}