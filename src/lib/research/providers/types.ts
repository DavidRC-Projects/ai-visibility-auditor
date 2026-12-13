export const RESEARCH_PROMPT_VERSION = "2026.03.1";

export const PROVIDER_NAMES = ["openai", "gemini", "perplexity"] as const;
export type ProviderName = (typeof PROVIDER_NAMES)[number];

export type ResearchProviderInput = {
  query: string;
  location?: string;
  businessName?: string;
  websiteUrl?: string;
  competitorNames?: string[];
};

export type NormalizedCitation = {
  url: string | null;
  title: string | null;
  excerpt: string | null;
  raw?: unknown;
};

export type ProviderUsage = {
  inputTokens?: number;
  outputTokens?: number;
  searchQueries?: number;
};

export type ProviderResult = {
  answerText: string;
  raw: unknown;
  citations: NormalizedCitation[];
  model: string;
  groundingEnabled: boolean;
  apiConfig: Record<string, unknown>;
  usage?: ProviderUsage;
};

export type ResearchProvider = {
  readonly name: ProviderName | "stub";
  isConfigured(): boolean;
  runQuery(input: ResearchProviderInput): Promise<ProviderResult>;
};

export class ProviderPermanentError extends Error {
  readonly retryable = false;
}

export class ProviderRetryableError extends Error {
  readonly retryable = true;
}