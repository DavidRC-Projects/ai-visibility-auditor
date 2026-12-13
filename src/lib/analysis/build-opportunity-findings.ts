import { answerMentionsBusiness } from "./answer-mentions-business";
import { competitorsMentionedInAnswer } from "./answer-mentions-competitor";
import { customerIntentLabel } from "./customer-intent-label";
import type {
  OpportunityBand,
  OpportunityEvidence,
  OpportunityFinding,
  ProviderCompetitorRec,
} from "./opportunities-types";
import type { SearchQueryCategory } from "@/src/lib/research/question-set";

export type QueryAnswerRow = {
  searchQueryId: string;
  questionText: string;
  category: SearchQueryCategory;
  provider: string;
  answerText: string;
  citations: {
    title: string | null;
    url: string | null;
    excerpt: string | null;
  }[];
};

export function excerptAnswer(text: string, maxLen = 220): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLen) {
    return normalized;
  }
  return `${normalized.slice(0, maxLen - 1)}…`;
}

function classifyBand(input: {
  businessMentions: number;
  totalAnswers: number;
  competitorAnswerCount: number;
}): OpportunityBand | null {
  const { businessMentions, totalAnswers, competitorAnswerCount } = input;
  if (totalAnswers === 0) {
    return null;
  }

  const majority = Math.ceil(totalAnswers / 2);

  if (businessMentions >= majority && competitorAnswerCount <= businessMentions) {
    return null;
  }

  if (businessMentions === 0 && competitorAnswerCount >= majority) {
    return "missing";
  }

  if (businessMentions > 0 && competitorAnswerCount > businessMentions) {
    return "weak_visibility";
  }

  return "opportunity";
}

export function buildOpportunityFindings(input: {
  businessName: string;
  competitorNames: string[];
  answers: QueryAnswerRow[];
}): OpportunityFinding[] {
  const byQuery = new Map<string, QueryAnswerRow[]>();

  for (const row of input.answers) {
    const list = byQuery.get(row.searchQueryId) ?? [];
    list.push(row);
    byQuery.set(row.searchQueryId, list);
  }

  const findings: OpportunityFinding[] = [];

  for (const [searchQueryId, rows] of byQuery) {
    if (!rows.length) continue;

    const questionText = rows[0].questionText;
    const category = rows[0].category;
    let businessMentions = 0;
    let competitorAnswerCount = 0;
    const evidence: OpportunityEvidence[] = [];
    const byProvider = new Map<string, string[]>();

    for (const row of rows) {
      const businessMentioned = answerMentionsBusiness(
        row.answerText,
        input.businessName,
      );
      if (businessMentioned) {
        businessMentions += 1;
      }

      const competitorsHit = competitorsMentionedInAnswer(
        row.answerText,
        input.competitorNames,
      );
      if (competitorsHit.length > 0) {
        competitorAnswerCount += 1;
        byProvider.set(row.provider, competitorsHit);
      }

      evidence.push({
        provider: row.provider,
        excerpt: excerptAnswer(row.answerText),
        businessMentioned,
        competitorsMentioned: competitorsHit,
        citations: row.citations.map((c) => ({
          title: c.title,
          url: c.url,
          excerpt: c.excerpt,
        })),
      });
    }

    const band = classifyBand({
      businessMentions,
      totalAnswers: rows.length,
      competitorAnswerCount,
    });

    if (!band) {
      continue;
    }

    const providersRecommendingCompetitors: ProviderCompetitorRec[] = [
      ...byProvider.entries(),
    ].map(([provider, competitors]) => ({
      provider,
      competitors,
    }));

    findings.push({
      id: searchQueryId,
      searchQueryId,
      questionText,
      category,
      customerIntentLabel: customerIntentLabel(category),
      band,
      businessMentions,
      totalAnswers: rows.length,
      competitorAnswerCount,
      providersRecommendingCompetitors,
      evidence,
    });
  }

  const order: Record<OpportunityBand, number> = {
    missing: 0,
    weak_visibility: 1,
    opportunity: 2,
  };

  return findings.sort(
    (a, b) =>
      order[a.band] - order[b.band] ||
      a.questionText.localeCompare(b.questionText),
  );
}