import type { DraftSearchQuery } from "./question-set";
import { QUESTION_SET_VERSION } from "./question-set";

export function mapSearchQueriesToDbRows(
  reportId: string,
  questions: DraftSearchQuery[],
) {
  if (questions.length === 0) {
    throw new Error("Cannot persist an empty question set");
  }

  const seen = new Set<string>();
  for (const q of questions) {
    const key = q.queryText.toLowerCase();
    if (seen.has(key)) {
      throw new Error(`Duplicate query text would violate DB constraint: ${q.queryText}`);
    }
    seen.add(key);
    if (q.isBranded) {
      throw new Error("Branded queries must not be persisted to the visibility set");
    }
    if (!q.queryText.trim()) {
      throw new Error("Query text cannot be empty");
    }
  }

  return questions.map((q) => ({
    report_id: reportId,
    query_text: q.queryText.trim(),
    category: q.category,
    is_branded: false,
    question_set_version: QUESTION_SET_VERSION,
    display_order: q.displayOrder,
  }));
}