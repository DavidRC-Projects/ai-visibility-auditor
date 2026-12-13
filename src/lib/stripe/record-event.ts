import "server-only";

import { createAdminClient } from "@/src/lib/supabase/admin";

export type RecordStripeEventResult = "inserted" | "duplicate";

export async function recordStripeEvent(event: {
  id: string;
  type: string;
}): Promise<RecordStripeEventResult> {
  const admin = createAdminClient();
  const { error } = await admin.from("stripe_events").insert({
    id: event.id,
    type: event.type,
  });

  if (error) {
    if (error.code === "23505") {
      return "duplicate";
    }
    throw new Error(`Failed to record stripe event: ${error.message}`);
  }
  return "inserted";
}