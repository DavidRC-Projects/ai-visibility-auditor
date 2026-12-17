import { createAdminClient } from "@/src/lib/supabase/admin";

export async function purgeExpiredFreeScans(): Promise<number> {
  const admin = createAdminClient();
  const now = new Date().toISOString();

  const { data, error } = await admin
    .from("free_scans")
    .delete()
    .lt("expires_at", now)
    .select("id");

  if (error) {
    throw new Error(`Failed to purge expired free scans: ${error.message}`);
  }

  return data?.length ?? 0;
}