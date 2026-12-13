import { describe, expect, it } from "vitest";

import { answerMentionsBusiness } from "./answer-mentions-business";
import { buildReportAnalysis } from "./score-report";

describe("answerMentionsBusiness", () => {
  it("matches whole business name only", () => {
    expect(
      answerMentionsBusiness(
        "Try Acme Plumbing Ltd for emergency work.",
        "Acme Plumbing Ltd",
      ),
    ).toBe(true);
    expect(
      answerMentionsBusiness("Acme Plumbing Ltdshire is different", "Acme Plumbing Ltd"),
    ).toBe(false);
  });
});

describe("buildReportAnalysis", () => {
  it("scores mentions and citations", () => {
    const result = buildReportAnalysis({
      businessName: "Bright Spark Electric",
      answers: [
        {
          provider: "openai",
          answerText: "Bright Spark Electric is a trusted local option.",
          citationCount: 1,
        },
        {
          provider: "gemini",
          answerText: "Several electricians serve the area.",
          citationCount: 0,
        },
        {
          provider: "perplexity",
          answerText: "Bright Spark Electric appears in recent roundups.",
          citationCount: 1,
        },
      ],
    });

    expect(result.mentionCount).toBe(2);
    expect(result.answerCount).toBe(3);
    expect(result.visibilityScore).toBeGreaterThan(0);
    expect(result.recommendations.length).toBeGreaterThan(0);
  });
});