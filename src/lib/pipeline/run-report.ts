import "server-only";

import { crawlReportWebsite } from "@/src/lib/crawler/crawl-report";
import { discoverCompetitorsForReport } from "@/src/lib/research/discover-competitors";
import { persistSearchQuestionsForReport } from "@/src/lib/research/persist-questions";
import { completeReportAfterAnalysis } from "@/src/lib/analysis/complete-report";
import { runProviderResearchForReport } from "@/src/lib/research/run-provider-research";
import { transitionReport } from "@/src/lib/reports/enqueue";
import { loadReportResearchContext } from "./load-context";

export async function runReportPipeline(reportId: string): Promise<void> {
  await transitionReport(reportId, "queued", "crawling");

  try {
    await crawlReportWebsite(reportId);
    await transitionReport(reportId, "crawling", "discovering_competitors");

    const ctx = await loadReportResearchContext(reportId);

    await discoverCompetitorsForReport({
      reportId,
      industry: ctx.industry,
      location: ctx.location,
      serviceFocus: ctx.serviceFocus,
      businessName: ctx.businessName,
      topicHeadings: ctx.profile.topicHeadings,
    });

    await persistSearchQuestionsForReport(reportId, {
      industry: ctx.industry,
      location: ctx.location,
      serviceFocus: ctx.serviceFocus,
      businessName: ctx.businessName,
      topicHeadings: ctx.profile.topicHeadings,
    });

    await transitionReport(reportId, "discovering_competitors", "researching");

    await runProviderResearchForReport(reportId, ctx.location);
    await transitionReport(reportId, "researching", "analysing");

    await completeReportAfterAnalysis(reportId);
  } catch (err) {
    console.error(`Report pipeline failed for ${reportId}`, err);
    await failReportFromCurrentStep(reportId);
    throw err;
  }
}

async function failReportFromCurrentStep(reportId: string): Promise<void> {
  const admin = (await import("@/src/lib/supabase/admin")).createAdminClient();
  const { data } = await admin
    .from("reports")
    .select("status")
    .eq("id", reportId)
    .maybeSingle();

  const status = data?.status;
  const allowed = [
    "crawling",
    "discovering_competitors",
    "researching",
    "analysing",
    "generating_pdf",
  ] as const;
  if (!status || !(allowed as readonly string[]).includes(status)) {
    return;
  }

  try {
    await transitionReport(reportId, status, "failed");
  } catch {
    /* ignore */
  }
}