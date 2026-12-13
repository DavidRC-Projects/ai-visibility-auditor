import { describe, expect, it } from "vitest";

import { buildOpportunityFindings } from "./build-opportunity-findings";

describe("buildOpportunityFindings", () => {
  const competitors = ["Rapid Flow Plumbing", "Manchester Heat Ltd"];

  it("classifies missing when business absent and competitors dominate", () => {
    const findings = buildOpportunityFindings({
      businessName: "Northline Plumbing",
      competitorNames: competitors,
      answers: [
        {
          searchQueryId: "q1",
          questionText: "Emergency plumber in Manchester",
          category: "service",
          provider: "openai",
          answerText: "Call Rapid Flow Plumbing for emergencies.",
          citations: [],
        },
        {
          searchQueryId: "q1",
          questionText: "Emergency plumber in Manchester",
          category: "service",
          provider: "gemini",
          answerText: "Rapid Flow Plumbing and Manchester Heat Ltd are options.",
          citations: [],
        },
        {
          searchQueryId: "q1",
          questionText: "Emergency plumber in Manchester",
          category: "service",
          provider: "perplexity",
          answerText: "Consider Rapid Flow Plumbing.",
          citations: [],
        },
      ],
    });

    expect(findings).toHaveLength(1);
    expect(findings[0].band).toBe("missing");
    expect(findings[0].businessMentions).toBe(0);
    expect(findings[0].competitorAnswerCount).toBe(3);
  });

  it("classifies weak visibility when business appears but less than competitors", () => {
    const findings = buildOpportunityFindings({
      businessName: "Northline Plumbing",
      competitorNames: competitors,
      answers: [
        {
          searchQueryId: "q2",
          questionText: "Boiler repair near Manchester",
          category: "service",
          provider: "openai",
          answerText: "Northline Plumbing can help with boilers.",
          citations: [],
        },
        {
          searchQueryId: "q2",
          questionText: "Boiler repair near Manchester",
          category: "service",
          provider: "gemini",
          answerText: "Rapid Flow Plumbing is well known for boiler repair.",
          citations: [],
        },
        {
          searchQueryId: "q2",
          questionText: "Boiler repair near Manchester",
          category: "service",
          provider: "perplexity",
          answerText: "Manchester Heat Ltd handles boiler repair.",
          citations: [],
        },
      ],
    });

    expect(findings).toHaveLength(1);
    expect(findings[0].band).toBe("weak_visibility");
    expect(findings[0].businessMentions).toBe(1);
    expect(findings[0].competitorAnswerCount).toBe(2);
  });

  it("omits strong queries where business leads", () => {
    const findings = buildOpportunityFindings({
      businessName: "Northline Plumbing",
      competitorNames: competitors,
      answers: [
        {
          searchQueryId: "q3",
          questionText: "Reliable plumber Manchester",
          category: "recommendation",
          provider: "openai",
          answerText: "Northline Plumbing is a solid choice.",
          citations: [],
        },
        {
          searchQueryId: "q3",
          questionText: "Reliable plumber Manchester",
          category: "recommendation",
          provider: "gemini",
          answerText: "Many customers mention Northline Plumbing.",
          citations: [],
        },
        {
          searchQueryId: "q3",
          questionText: "Reliable plumber Manchester",
          category: "recommendation",
          provider: "perplexity",
          answerText: "Northline Plumbing has good reviews.",
          citations: [],
        },
      ],
    });

    expect(findings).toHaveLength(0);
  });
});