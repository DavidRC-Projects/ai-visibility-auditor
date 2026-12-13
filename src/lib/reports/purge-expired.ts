import "server-only";

import { createAdminClient } from "@/src/lib/supabase/admin";

export async function purgeExpiredReports(): Promise<number> {
  const admin = createAdminClient();
  const now = new Date().toISOString();

  const { data, error } = await admin
    .from("reports")
    .delete()
    .lt("expires_at", now)
    .select("id");

  if (error) {
    throw new Error(`Failed to purge expired reports: ${error.message}`);
  }

  return data?.length ?? 0;
}