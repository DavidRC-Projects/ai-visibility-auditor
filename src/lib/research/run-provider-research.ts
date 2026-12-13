import "server-only";

import { createAdminClient } from "@/src/lib/supabase/admin";
import { executeWithRetry } from "./execute-with-retry";
import {
  ProviderPermanentError,
  RESEARCH_PROMPT_VERSION,
  type ProviderName,
} from "./providers/types";
import {
  getRegisteredProviders,
  getResearchExecutionMode,
} from "./providers/registry";

export type ProviderResearchSummary = {
  totalRuns: number;
  completedRuns: number;
  failedRuns: number;
  coverage: "full" | "partial";
};

export async function runProviderResearchForReport(
  reportId: string,
  location: string | undefined,
): Promise<ProviderResearchSummary> {
  const admin = createAdminClient();
  const mode = getResearchExecutionMode();

  const { data: queries, error: queryError } = await admin
    .from("search_queries")
    .select("id, query_text")
    .eq("report_id", reportId)
    .eq("is_branded", false)
    .order("display_order", { ascending: true });

  if (queryError) {
    throw new Error(`Failed to load queries: ${queryError.message}`);
  }
  if (!queries?.length) {
    throw new Error("No search queries found for report");
  }

  const { data: reportRow } = await admin
    .from("reports")
    .select("businesses ( name, website_url )")
    .eq("id", reportId)
    .single();

  const business = Array.isArray(reportRow?.businesses)
    ? reportRow?.businesses[0]
    : reportRow?.businesses;
  const businessName = business?.name as string | undefined;
  const websiteUrl = business?.website_url as string | undefined;

  const { data: competitorRows } = await admin
    .from("competitors")
    .select("business_name")
    .eq("report_id", reportId)
    .eq("removed_by_customer", false)
    .order("display_order", { ascending: true });
  const competitorNames = (competitorRows ?? []).map((r) => r.business_name as string);

  await admin.from("provider_runs").delete().eq("report_id", reportId);

  const providers = getRegisteredProviders();
  let completedRuns = 0;
  let failedRuns = 0;
  const totalRuns = queries.length * providers.length;

  for (const query of queries) {
    for (const { name, provider, live } of providers) {
      if (mode === "live" && !live) {
        await recordFailedRun({
          reportId,
          searchQueryId: query.id,
          provider: name,
          errorMessage: `${name.toUpperCase()} API key is not configured`,
        });
        failedRuns += 1;
        continue;
      }

      const started = Date.now();
      const runId = await createRunningRun({
        reportId,
        searchQueryId: query.id,
        provider: name,
        model: "pending",
      });

      try {
        const result = await executeWithRetry(() =>
          provider.runQuery({
            query: query.query_text,
            location,
            businessName,
            websiteUrl,
            competitorNames,
          }),
        );

        const durationMs = Date.now() - started;
        await completeRun({
          runId,
          reportId,
          model: result.model,
          apiConfig: result.apiConfig,
          groundingEnabled: result.groundingEnabled,
          durationMs,
          usage: result.usage,
          answerText: result.answerText,
          rawPayload: result.raw,
          citations: result.citations,
        });
        completedRuns += 1;
      } catch (err) {
        const durationMs = Date.now() - started;
        const message =
          err instanceof ProviderPermanentError || err instanceof Error
            ? err.message
            : "Unknown provider error";

        await failRun({
          runId,
          durationMs,
          errorMessage: message,
        });
        failedRuns += 1;
      }
    }
  }

  if (completedRuns === 0) {
    throw new Error("All provider runs failed");
  }

  const coverage: "full" | "partial" =
    completedRuns === totalRuns ? "full" : "partial";

  await admin
    .from("reports")
    .update({ coverage })
    .eq("id", reportId);

  return { totalRuns, completedRuns, failedRuns, coverage };
}

async function createRunningRun(options: {
  reportId: string;
  searchQueryId: string;
  provider: ProviderName;
  model: string;
}): Promise<string> {
  const admin = createAdminClient();
  const { data, error } = await admin
    .from("provider_runs")
    .insert({
      report_id: options.reportId,
      search_query_id: options.searchQueryId,
      provider: options.provider,
      model: options.model,
      status: "running",
      prompt_version: RESEARCH_PROMPT_VERSION,
    })
    .select("id")
    .single();

  if (error || !data) {
    throw new Error(`Failed to create provider run: ${error?.message}`);
  }
  return data.id;
}

async function recordFailedRun(options: {
  reportId: string;
  searchQueryId: string;
  provider: ProviderName;
  errorMessage: string;
}) {
  const admin = createAdminClient();
  await admin.from("provider_runs").upsert(
    {
      report_id: options.reportId,
      search_query_id: options.searchQueryId,
      provider: options.provider,
      model: "unconfigured",
      status: "failed",
      prompt_version: RESEARCH_PROMPT_VERSION,
      error_message: options.errorMessage,
      completed_at: new Date().toISOString(),
      grounding_enabled: false,
    },
    { onConflict: "report_id,search_query_id,provider" },
  );
}

async function completeRun(options: {
  runId: string;
  reportId: string;
  model: string;
  apiConfig: Record<string, unknown>;
  groundingEnabled: boolean;
  durationMs: number;
  usage?: Record<string, unknown>;
  answerText: string;
  rawPayload: unknown;
  citations: {
    url: string | null;
    title: string | null;
    excerpt: string | null;
    raw?: unknown;
  }[];
}) {
  const admin = createAdminClient();
  const { error: runError } = await admin
    .from("provider_runs")
    .update({
      model: options.model,
      api_config: options.apiConfig,
      grounding_enabled: options.groundingEnabled,
      status: "completed",
      duration_ms: options.durationMs,
      usage: options.usage ?? null,
      completed_at: new Date().toISOString(),
      error_message: null,
    })
    .eq("id", options.runId);

  if (runError) {
    throw new Error(`Failed to complete provider run: ${runError.message}`);
  }

  const { data: answer, error: answerError } = await admin
    .from("provider_answers")
    .insert({
      provider_run_id: options.runId,
      report_id: options.reportId,
      answer_text: options.answerText,
      raw_payload: options.rawPayload,
    })
    .select("id")
    .single();

  if (answerError || !answer) {
    throw new Error(`Failed to store provider answer: ${answerError?.message}`);
  }

  if (options.citations.length) {
    const { error: citError } = await admin.from("citations").insert(
      options.citations.map((c) => ({
        provider_answer_id: answer.id,
        report_id: options.reportId,
        url: c.url,
        title: c.title,
        excerpt: c.excerpt,
        raw: c.raw ?? null,
      })),
    );
    if (citError) {
      throw new Error(`Failed to store citations: ${citError.message}`);
    }
  }
}

async function failRun(options: {
  runId: string;
  durationMs: number;
  errorMessage: string;
}) {
  const admin = createAdminClient();
  await admin
    .from("provider_runs")
    .update({
      status: "failed",
      duration_ms: options.durationMs,
      error_message: options.errorMessage,
      completed_at: new Date().toISOString(),
    })
    .eq("id", options.runId);
}