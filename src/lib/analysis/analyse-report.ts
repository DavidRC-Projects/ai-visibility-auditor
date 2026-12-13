import "server-only";

import { createAdminClient } from "@/src/lib/supabase/admin";
import {
  buildReportAnalysis,
  type ReportAnalysisResult,
} from "./score-report";
import { buildOpportunityFindings } from "./build-opportunity-findings";
import { buildFixRecommendations } from "./build-fix-recommendations";
import {
  loadCompetitorNamesForReport,
  loadQueryAnswersForReport,
} from "./load-query-answers";

export async function analyseReport(
  reportId: string,
): Promise<ReportAnalysisResult> {
  const admin = createAdminClient();

  const { data: report, error: reportError } = await admin
    .from("reports")
    .select(
      `
      id,
      businesses ( name, industry, location, service_focus )
    `,
    )
    .eq("id", reportId)
    .single();

  if (reportError || !report) {
    throw new Error(`Report not found: ${reportError?.message ?? reportId}`);
  }

  const business = Array.isArray(report.businesses)
    ? report.businesses[0]
    : report.businesses;

  if (!business?.name) {
    throw new Error("Report is missing business name");
  }

  const { data: runs, error: runError } = await admin
    .from("provider_runs")
    .select("id, provider")
    .eq("report_id", reportId)
    .eq("status", "completed");

  if (runError) {
    throw new Error(`Failed to load provider runs: ${runError.message}`);
  }

  if (!runs?.length) {
    throw new Error("No completed provider runs to analyse");
  }

  const runProvider = new Map(runs.map((r) => [r.id, r.provider as string]));

  const { data: answerRows, error: answerError } = await admin
    .from("provider_answers")
    .select("id, answer_text, provider_run_id")
    .eq("report_id", reportId);

  if (answerError) {
    throw new Error(`Failed to load provider answers: ${answerError.message}`);
  }

  const answerIds = answerRows?.map((a) => a.id) ?? [];
  const citationCounts = new Map<string, number>();

  if (answerIds.length > 0) {
    const { data: citations } = await admin
      .from("citations")
      .select("provider_answer_id")
      .in("provider_answer_id", answerIds);

    for (const row of citations ?? []) {
      const id = row.provider_answer_id as string;
      citationCounts.set(id, (citationCounts.get(id) ?? 0) + 1);
    }
  }

  const answers =
    answerRows
      ?.map((row) => {
        const provider = runProvider.get(row.provider_run_id);
        if (!provider) return null;
        return {
          provider,
          answerText: row.answer_text,
          citationCount: citationCounts.get(row.id) ?? 0,
        };
      })
      .filter(Boolean) ?? [];

  const analysis = buildReportAnalysis({
    businessName: business.name,
    answers: answers as {
      provider: string;
      answerText: string;
      citationCount: number;
    }[],
  });

  const queryAnswers = await loadQueryAnswersForReport(reportId);
  const competitorNames = await loadCompetitorNamesForReport(reportId);
  const opportunities = buildOpportunityFindings({
    businessName: business.name,
    competitorNames,
    answers: queryAnswers,
  });
  const fixRecommendations = buildFixRecommendations(opportunities, {
    businessName: business.name,
    industry: business.industry,
    location: business.location,
    serviceFocus: business.service_focus,
  });

  const { error: upsertError } = await admin.from("report_results").upsert(
    {
      report_id: reportId,
      visibility_score: analysis.visibilityScore,
      mention_count: analysis.mentionCount,
      answer_count: analysis.answerCount,
      provider_breakdown: analysis.providerBreakdown,
      highlights: analysis.highlights,
      recommendations: analysis.recommendations,
      opportunities,
      fix_recommendations: fixRecommendations,
    },
    { onConflict: "report_id" },
  );

  if (upsertError) {
    if (upsertError.message.includes("Could not find the table")) {
      throw new Error(
        "report_results table missing. Apply supabase/migrations/0005_report_results.sql in the SQL Editor.",
      );
    }
    throw new Error(`Failed to store report results: ${upsertError.message}`);
  }

  return analysis;
}