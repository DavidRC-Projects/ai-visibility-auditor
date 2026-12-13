import "server-only";

import { createAdminClient } from "@/src/lib/supabase/admin";
import type { QueryAnswerRow } from "./build-opportunity-findings";
import type { SearchQueryCategory } from "@/src/lib/research/question-set";

export async function loadQueryAnswersForReport(
  reportId: string,
): Promise<QueryAnswerRow[]> {
  const admin = createAdminClient();

  const { data: queries, error: queryError } = await admin
    .from("search_queries")
    .select("id, query_text, category")
    .eq("report_id", reportId)
    .eq("is_branded", false);

  if (queryError) {
    throw new Error(`Failed to load search queries: ${queryError.message}`);
  }

  const queryMap = new Map(
    (queries ?? []).map((q) => [
      q.id,
      {
        questionText: q.query_text as string,
        category: q.category as SearchQueryCategory,
      },
    ]),
  );

  const { data: runs, error: runError } = await admin
    .from("provider_runs")
    .select("id, search_query_id, provider")
    .eq("report_id", reportId)
    .eq("status", "completed");

  if (runError) {
    throw new Error(`Failed to load provider runs: ${runError.message}`);
  }

  if (!runs?.length) {
    return [];
  }

  const runMeta = new Map(
    runs.map((r) => [
      r.id,
      {
        searchQueryId: r.search_query_id as string,
        provider: r.provider as string,
      },
    ]),
  );

  const { data: answers, error: answerError } = await admin
    .from("provider_answers")
    .select("id, answer_text, provider_run_id")
    .eq("report_id", reportId);

  if (answerError) {
    throw new Error(`Failed to load provider answers: ${answerError.message}`);
  }

  const answerIds = answers?.map((a) => a.id) ?? [];
  const citationsByAnswer = new Map<
    string,
    { title: string | null; url: string | null; excerpt: string | null }[]
  >();

  if (answerIds.length > 0) {
    const { data: citations } = await admin
      .from("citations")
      .select("provider_answer_id, title, url, excerpt")
      .in("provider_answer_id", answerIds);

    for (const c of citations ?? []) {
      const id = c.provider_answer_id as string;
      const list = citationsByAnswer.get(id) ?? [];
      list.push({
        title: c.title,
        url: c.url,
        excerpt: c.excerpt,
      });
      citationsByAnswer.set(id, list);
    }
  }

  const rows: QueryAnswerRow[] = [];

  for (const answer of answers ?? []) {
    const meta = runMeta.get(answer.provider_run_id);
    if (!meta) continue;
    const query = queryMap.get(meta.searchQueryId);
    if (!query) continue;

    rows.push({
      searchQueryId: meta.searchQueryId,
      questionText: query.questionText,
      category: query.category,
      provider: meta.provider,
      answerText: answer.answer_text,
      citations: citationsByAnswer.get(answer.id) ?? [],
    });
  }

  return rows;
}

export async function loadCompetitorNamesForReport(
  reportId: string,
): Promise<string[]> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("competitors")
    .select("business_name")
    .eq("report_id", reportId)
    .eq("removed_by_customer", false)
    .order("display_order", { ascending: true });

  return (data ?? []).map((r) => r.business_name as string);
}