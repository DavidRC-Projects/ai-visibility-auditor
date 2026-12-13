import "server-only";

import type { ProviderBreakdown } from "@/src/lib/analysis/score-report";
import { getReportEvidence } from "@/src/lib/reports/report-evidence";
import { createAdminClient } from "@/src/lib/supabase/admin";
import type { FixRecommendation, OpportunityFinding } from "@/src/lib/analysis/opportunities-types";
import type { ReportPdfInput } from "./build-report-pdf";

export async function loadReportPdfInput(
  reportId: string,
): Promise<ReportPdfInput | null> {
  const admin = createAdminClient();

  const { data: report } = await admin
    .from("reports")
    .select(
      `
      status,
      businesses ( name, website_url, industry, location )
    `,
    )
    .eq("id", reportId)
    .maybeSingle();

  if (!report || report.status !== "completed") {
    return null;
  }

  const business = Array.isArray(report.businesses)
    ? report.businesses[0]
    : report.businesses;

  if (!business) {
    return null;
  }

  const { data: results } = await admin
    .from("report_results")
    .select(
      "visibility_score, mention_count, answer_count, highlights, recommendations, provider_breakdown, opportunities, fix_recommendations",
    )
    .eq("report_id", reportId)
    .maybeSingle();

  if (!results) {
    return null;
  }

  const { data: competitors } = await admin
    .from("competitors")
    .select("business_name")
    .eq("report_id", reportId)
    .order("display_order", { ascending: true });

  const evidence = await getReportEvidence(reportId);

  return {
    businessName: business.name,
    websiteUrl: business.website_url,
    industry: business.industry,
    location: business.location,
    visibilityScore: results.visibility_score,
    mentionCount: results.mention_count,
    answerCount: results.answer_count,
    highlights: results.highlights as string[],
    recommendations: results.recommendations as ReportPdfInput["recommendations"],
    opportunities: (results.opportunities ?? []) as OpportunityFinding[],
    fixRecommendations: (results.fix_recommendations ??
      []) as FixRecommendation[],
    competitorNames: (competitors ?? []).map((c) => c.business_name),
    providerBreakdown: (results.provider_breakdown ??
      {}) as ProviderBreakdown,
    questions: evidence.questions,
    generatedAt: new Date(),
  };
}