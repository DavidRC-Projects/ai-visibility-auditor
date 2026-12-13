import type { SearchQueryCategory } from "@/src/lib/research/question-set";

export const OPPORTUNITY_ANALYSIS_VERSION = "2026.03.1";

export type OpportunityBand = "missing" | "weak_visibility" | "opportunity";

export type OpportunityCitation = {
  title: string | null;
  url: string | null;
  excerpt: string | null;
};

export type OpportunityEvidence = {
  provider: string;
  excerpt: string;
  businessMentioned: boolean;
  competitorsMentioned: string[];
  citations: OpportunityCitation[];
};

export type ProviderCompetitorRec = {
  provider: string;
  competitors: string[];
};

export type OpportunityFinding = {
  id: string;
  searchQueryId: string;
  questionText: string;
  category: SearchQueryCategory;
  customerIntentLabel: string;
  band: OpportunityBand;
  businessMentions: number;
  totalAnswers: number;
  competitorAnswerCount: number;
  providersRecommendingCompetitors: ProviderCompetitorRec[];
  evidence: OpportunityEvidence[];
};

export type FixImpact = "high" | "medium" | "low";
export type FixEffort = "low" | "medium" | "high";

export type FixRecommendation = {
  opportunityId: string;
  questionText: string;
  priority: number;
  impact: FixImpact;
  effort: FixEffort;
  title: string;
  rationale: string;
  suggestedPage: {
    title: string;
    h1: string;
    sections: string[];
  };
  faqs: { question: string; answer: string }[];
  structuredData: string[];
  successMeasurement: string;
};