import { PAID_REPORT_QUESTION_COUNT, type FreeScanReadiness, type FreeScanResults } from "./free-scan-results";
import { METHODOLOGY_VERSION } from "@/src/lib/research/methodology";

export type FreeScanAnswerRow = {
  provider: string;
  questionText: string;
  answerText: string;
  businessMentioned: boolean;
};

export type BuildFreeScanSummaryInput = {
  researchMode: "stub" | "live";
  businessName: string;
  crawl: FreeScanResults["crawl"];
  questionsTested: string[];
  answers: FreeScanAnswerRow[];
};

function classifyReadiness(input: {
  businessMentions: number;
  totalAnswers: number;
  pagesStored: number;
  blockedOrFailed: number;
}): FreeScanReadiness {
  if (
    input.businessMentions === 0 &&
    (input.pagesStored === 0 || input.blockedOrFailed > input.pagesStored)
  ) {
    return "low";
  }
  const majority = Math.ceil(input.totalAnswers / 2) || 1;
  if (input.businessMentions >= majority && input.pagesStored > 0) {
    return "promising";
  }
  if (input.businessMentions === 0) {
    return "low";
  }
  return "moderate";
}

function excerpt(text: string, max = 160): string {
  const normalized = text.replace(/\s+/g, " ").trim();
  if (normalized.length <= max) return normalized;
  return `${normalized.slice(0, max - 1)}…`;
}

export function buildFreeScanSummary(input: BuildFreeScanSummaryInput): FreeScanResults {
  const businessMentions = input.answers.filter((a) => a.businessMentioned).length;
  const totalAnswers = input.answers.length;
  const readiness = classifyReadiness({
    businessMentions,
    totalAnswers,
    pagesStored: input.crawl.pagesStored,
    blockedOrFailed: input.crawl.blockedOrFailed,
  });

  const findings: string[] = [];

  if (input.crawl.pagesStored > 0) {
    findings.push(
      `We successfully fetched ${input.crawl.pagesStored} page(s) on your site for basic readability signals.`,
    );
  } else {
    findings.push(
      "We could not store readable pages from your website — check that the URL is public and not blocked for automated access.",
    );
  }

  if (input.crawl.sampleTitle) {
    findings.push(`Home or landing page title: “${input.crawl.sampleTitle}”.`);
  }

  if (totalAnswers > 0) {
    findings.push(
      businessMentions > 0
        ? `Your business name appeared in ${businessMentions} of ${totalAnswers} API answers we tested (sample questions only).`
        : `Your business name did not appear in the ${totalAnswers} API answers we tested — the full report tests more customer-style questions.`,
    );
  }

  if (input.crawl.schemaTypes.length > 0) {
    findings.push(
      `Structured data types detected include: ${input.crawl.schemaTypes.slice(0, 4).join(", ")}.`,
    );
  }

  const sampleSnippets = input.answers.slice(0, 2).map((row) => ({
    provider: row.provider,
    questionText: row.questionText,
    excerpt: excerpt(row.answerText),
  }));

  return {
    methodologyVersion: METHODOLOGY_VERSION,
    researchMode: input.researchMode,
    crawl: input.crawl,
    questionsTested: input.questionsTested,
    mentionSummary: { businessMentions, totalAnswers },
    readiness,
    findings: findings.slice(0, 4),
    upgradeTeaser: `The full £19.99 report runs ${PAID_REPORT_QUESTION_COUNT} customer-style questions across OpenAI and Gemini, discovers competitors, stores citations, and delivers a prioritised opportunity and fix plan.`,
    sampleSnippets,
  };
}