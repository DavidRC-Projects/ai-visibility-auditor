import "server-only";

import { createAdminClient } from "@/src/lib/supabase/admin";

export async function getReportResearchStats(reportId: string): Promise<{
  competitorCount: number;
  questionCount: number;
  providerRunsCompleted: number;
  providerRunsFailed: number;
}> {
  const admin = createAdminClient();

  const [competitors, questions, runsCompleted, runsFailed] = await Promise.all([
    admin
      .from("competitors")
      .select("id", { count: "exact", head: true })
      .eq("report_id", reportId)
      .eq("removed_by_customer", false),
    admin
      .from("search_queries")
      .select("id", { count: "exact", head: true })
      .eq("report_id", reportId)
      .eq("is_branded", false),
    admin
      .from("provider_runs")
      .select("id", { count: "exact", head: true })
      .eq("report_id", reportId)
      .eq("status", "completed"),
    admin
      .from("provider_runs")
      .select("id", { count: "exact", head: true })
      .eq("report_id", reportId)
      .eq("status", "failed"),
  ]);

  return {
    competitorCount: competitors.count ?? 0,
    questionCount: questions.count ?? 0,
    providerRunsCompleted: runsCompleted.count ?? 0,
    providerRunsFailed: runsFailed.count ?? 0,
  };
}