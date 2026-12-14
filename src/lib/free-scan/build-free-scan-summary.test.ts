import { describe, expect, it } from "vitest";

import { buildFreeScanSummary } from "./build-free-scan-summary";

describe("buildFreeScanSummary", () => {
  it("builds readiness and findings from real answer rows without competitor names", () => {
    const summary = buildFreeScanSummary({
      researchMode: "stub",
      businessName: "Northline Plumbing",
      crawl: {
        pagesAttempted: 3,
        pagesStored: 2,
        blockedOrFailed: 1,
        sampleTitle: "Northline Plumbing Manchester",
        sampleDescription: "Emergency plumbers",
        topicHeadings: ["Emergency plumbing"],
        schemaTypes: ["LocalBusiness"],
      },
      questionsTested: [
        "Recommend a reliable Plumbing company in Manchester.",
        "Who can help with emergency plumbing in Manchester?",
      ],
      answers: [
        {
          provider: "openai",
          questionText: "Recommend a reliable Plumbing company in Manchester.",
          answerText: "Several plumbing firms serve Manchester.",
          businessMentioned: false,
        },
        {
          provider: "gemini",
          questionText: "Recommend a reliable Plumbing company in Manchester.",
          answerText: "Northline Plumbing is often mentioned for reliability.",
          businessMentioned: true,
        },
      ],
    });

    expect(summary.readiness).toBe("promising");
    expect(summary.findings.length).toBeGreaterThanOrEqual(2);
    expect(summary.findings.join(" ")).not.toMatch(/Rapid Flow|competitor/i);
    expect(summary.upgradeTeaser).toMatch(/10/);
    expect(summary.mentionSummary).toEqual({
      businessMentions: 1,
      totalAnswers: 2,
    });
  });
});