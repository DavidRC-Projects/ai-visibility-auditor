import "server-only";

import { createAdminClient } from "@/src/lib/supabase/admin";
import { mapSearchQueriesToDbRows } from "./map-search-queries";
import { generateSearchQuestions, type QuestionGenerationInput } from "./question-set";

export async function persistSearchQuestionsForReport(
  reportId: string,
  input: QuestionGenerationInput,
): Promise<number> {
  const questions = generateSearchQuestions(input);

  const admin = createAdminClient();
  await admin.from("search_queries").delete().eq("report_id", reportId);

  const rows = mapSearchQueriesToDbRows(reportId, questions);
  const { error } = await admin.from("search_queries").insert(rows);

  if (error) {
    throw new Error(`Failed to store search queries: ${error.message}`);
  }

  return questions.length;
}