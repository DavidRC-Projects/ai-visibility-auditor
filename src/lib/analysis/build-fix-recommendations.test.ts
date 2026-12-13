import { describe, expect, it } from "vitest";

import { buildFixRecommendations } from "./build-fix-recommendations";
import type { OpportunityFinding } from "./opportunities-types";

const baseOpp: OpportunityFinding = {
  id: "q1",
  searchQueryId: "q1",
  questionText: "Emergency plumber in Manchester",
  category: "service",
  customerIntentLabel: "Specific service need",
  band: "missing",
  businessMentions: 0,
  totalAnswers: 3,
  competitorAnswerCount: 3,
  providersRecommendingCompetitors: [],
  evidence: [],
};

describe("buildFixRecommendations", () => {
  it("returns prioritized fixes with FAQs and schema hints", () => {
    const fixes = buildFixRecommendations([baseOpp], {
      businessName: "Northline Plumbing",
      industry: "Plumbing",
      location: "Manchester",
    });

    expect(fixes).toHaveLength(1);
    expect(fixes[0].priority).toBe(1);
    expect(fixes[0].faqs.length).toBeGreaterThanOrEqual(2);
    expect(fixes[0].structuredData.length).toBeGreaterThan(0);
    expect(fixes[0].title.toLowerCase()).toContain("emergency");
  });
});