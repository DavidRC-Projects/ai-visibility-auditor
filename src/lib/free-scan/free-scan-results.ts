import { METHODOLOGY_VERSION } from "@/src/lib/research/methodology";

export type FreeScanReadiness = "low" | "moderate" | "promising";

export type FreeScanResults = {
  methodologyVersion: typeof METHODOLOGY_VERSION;
  researchMode: "stub" | "live";
  crawl: {
    pagesAttempted: number;
    pagesStored: number;
    blockedOrFailed: number;
    sampleTitle: string | null;
    sampleDescription: string | null;
    topicHeadings: string[];
    schemaTypes: string[];
  };
  questionsTested: string[];
  mentionSummary: {
    businessMentions: number;
    totalAnswers: number;
  };
  readiness: FreeScanReadiness;
  findings: string[];
  upgradeTeaser: string;
  sampleSnippets: { provider: string; questionText: string; excerpt: string }[];
};

export const PAID_REPORT_QUESTION_COUNT = 10;