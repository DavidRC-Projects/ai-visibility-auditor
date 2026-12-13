import "server-only";

import { createAdminClient } from "@/src/lib/supabase/admin";

export type ReportEvidence = {
  competitors: { name: string; reason: string }[];
  questions: string[];
};

export async function getReportEvidence(
  reportId: string,
): Promise<ReportEvidence> {
  const admin = createAdminClient();

  const [competitors, questions] = await Promise.all([
    admin
      .from("competitors")
      .select("business_name, selection_reason")
      .eq("report_id", reportId)
      .eq("removed_by_customer", false)
      .order("display_order", { ascending: true }),
    admin
      .from("search_queries")
      .select("query_text")
      .eq("report_id", reportId)
      .eq("is_branded", false)
      .order("display_order", { ascending: true }),
  ]);

  return {
    competitors: (competitors.data ?? []).map((row) => ({
      name: row.business_name,
      reason: row.selection_reason,
    })),
    questions: (questions.data ?? []).map((row) => row.query_text),
  };
}