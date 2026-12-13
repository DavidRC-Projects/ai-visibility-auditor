import "server-only";

import type {
  FixRecommendation,
  OpportunityFinding,
} from "@/src/lib/analysis/opportunities-types";
import type {
  ProviderBreakdown,
  ReportRecommendation,
} from "@/src/lib/analysis/score-report";
import { createAdminClient } from "@/src/lib/supabase/admin";

export type ReportResultsView = {
  visibilityScore: number;
  mentionCount: number;
  answerCount: number;
  highlights: string[];
  recommendations: ReportRecommendation[];
  providerBreakdown: ProviderBreakdown;
  opportunities: OpportunityFinding[];
  fixRecommendations: FixRecommendation[];
};

export async function getReportResults(
  reportId: string,
): Promise<ReportResultsView | null> {
  const admin = createAdminClient();

  const { data, error } = await admin
    .from("report_results")
    .select(
      "visibility_score, mention_count, answer_count, highlights, recommendations, provider_breakdown, opportunities, fix_recommendations",
    )
    .eq("report_id", reportId)
    .maybeSingle();

  if (error || !data) {
    return null;
  }

  return {
    visibilityScore: data.visibility_score,
    mentionCount: data.mention_count,
    answerCount: data.answer_count,
    highlights: data.highlights as string[],
    recommendations: data.recommendations as ReportRecommendation[],
    providerBreakdown: (data.provider_breakdown ?? {}) as ProviderBreakdown,
    opportunities: (data.opportunities ?? []) as OpportunityFinding[],
    fixRecommendations: (data.fix_recommendations ??
      []) as FixRecommendation[],
  };
}