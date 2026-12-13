import { answerMentionsBusiness } from "./answer-mentions-business";

export type ProviderBreakdown = Record<
  string,
  { mentions: number; total: number; citationAnswers: number }
>;

export type ReportRecommendation = {
  title: string;
  detail: string;
  priority: "high" | "medium" | "low";
};

export type ReportAnalysisResult = {
  visibilityScore: number;
  mentionCount: number;
  answerCount: number;
  providerBreakdown: ProviderBreakdown;
  highlights: string[];
  recommendations: ReportRecommendation[];
};

export type AnswerRow = {
  provider: string;
  answerText: string;
  citationCount: number;
};

export function buildReportAnalysis(input: {
  businessName: string;
  answers: AnswerRow[];
}): ReportAnalysisResult {
  const providerBreakdown: ProviderBreakdown = {};
  let mentionCount = 0;
  let citationAnswers = 0;

  for (const row of input.answers) {
    const bucket = providerBreakdown[row.provider] ?? {
      mentions: 0,
      total: 0,
      citationAnswers: 0,
    };
    bucket.total += 1;

    if (answerMentionsBusiness(row.answerText, input.businessName)) {
      bucket.mentions += 1;
      mentionCount += 1;
    }
    if (row.citationCount > 0) {
      bucket.citationAnswers += 1;
      citationAnswers += 1;
    }

    providerBreakdown[row.provider] = bucket;
  }

  const answerCount = input.answers.length;
  const mentionRate = answerCount > 0 ? mentionCount / answerCount : 0;
  const citationRate = answerCount > 0 ? citationAnswers / answerCount : 0;

  const providerScores = Object.values(providerBreakdown).map((b) =>
    b.total > 0 ? b.mentions / b.total : 0,
  );
  const avgProviderScore =
    providerScores.length > 0
      ? providerScores.reduce((a, b) => a + b, 0) / providerScores.length
      : 0;

  const visibilityScore = Math.round(
    mentionRate * 55 + citationRate * 25 + avgProviderScore * 20,
  );

  const highlights = buildHighlights({
    businessName: input.businessName,
    mentionCount,
    answerCount,
    providerBreakdown,
    citationAnswers,
  });

  const recommendations = buildRecommendations({
    mentionRate,
    citationRate,
    providerBreakdown,
  });

  return {
    visibilityScore: Math.min(100, Math.max(0, visibilityScore)),
    mentionCount,
    answerCount,
    providerBreakdown,
    highlights,
    recommendations,
  };
}

function buildHighlights(input: {
  businessName: string;
  mentionCount: number;
  answerCount: number;
  providerBreakdown: ProviderBreakdown;
  citationAnswers: number;
}): string[] {
  const lines: string[] = [];

  if (input.answerCount === 0) {
    lines.push("No provider answers were available to score.");
    return lines;
  }

  const rate = Math.round((input.mentionCount / input.answerCount) * 100);
  lines.push(
    `${input.businessName} was mentioned in ${input.mentionCount} of ${input.answerCount} AI answers (${rate}%).`,
  );

  if (input.citationAnswers > 0) {
    lines.push(
      `${input.citationAnswers} answers included a source link relevant to your market.`,
    );
  }

  const ranked = Object.entries(input.providerBreakdown)
    .map(([provider, stats]) => ({
      provider,
      rate: stats.total > 0 ? stats.mentions / stats.total : 0,
    }))
    .sort((a, b) => b.rate - a.rate);

  if (ranked[0]) {
    lines.push(
      `Strongest visibility on ${ranked[0].provider}: ${Math.round(ranked[0].rate * 100)}% mention rate.`,
    );
  }

  return lines;
}

function buildRecommendations(input: {
  mentionRate: number;
  citationRate: number;
  providerBreakdown: ProviderBreakdown;
}): ReportRecommendation[] {
  const recs: ReportRecommendation[] = [];

  if (input.mentionRate < 0.35) {
    recs.push({
      title: "Strengthen local authority signals",
      detail:
        "Publish clear service pages for your core offerings, add LocalBusiness schema with name, address, and services, and gather recent Google reviews that mention specific jobs you completed.",
      priority: "high",
    });
  }

  if (input.citationRate < 0.25) {
    recs.push({
      title: "Earn citable third-party mentions",
      detail:
        "List your business on reputable directories in your trade and location, contribute expert answers on industry forums, and ensure press or partner pages link to your official site.",
      priority: "high",
    });
  }

  const weakProviders = Object.entries(input.providerBreakdown).filter(
    ([, stats]) => stats.total >= 3 && stats.mentions / stats.total < 0.3,
  );

  for (const [provider] of weakProviders) {
    recs.push({
      title: `Improve ${provider} discoverability`,
      detail: `Your mention rate on ${provider} lagged other providers. Add concise FAQ content that mirrors how customers phrase questions, and keep NAP (name, address, phone) consistent everywhere online.`,
      priority: "medium",
    });
  }

  if (recs.length === 0) {
    recs.push({
      title: "Maintain momentum",
      detail:
        "You are appearing in a healthy share of simulated customer queries. Refresh top service pages quarterly and monitor new competitor content in your area.",
      priority: "low",
    });
  }

  return recs;
}