import { describe, expect, it } from "vitest";

import {
  sampleFixRecommendations,
  sampleOpportunities,
  sampleReportDemo,
} from "./sample-report-fixture";

describe("sample report fixture", () => {
  it("includes three opportunity bands with evidence", () => {
    expect(sampleOpportunities).toHaveLength(3);
    const bands = new Set(sampleOpportunities.map((o) => o.band));
    expect(bands.has("missing")).toBe(true);
    expect(bands.has("weak_visibility")).toBe(true);
    expect(bands.has("opportunity")).toBe(true);
    for (const opp of sampleOpportunities) {
      expect(opp.evidence.length).toBeGreaterThanOrEqual(2);
    }
  });

  it("orders fix priorities and ties to opportunities", () => {
    expect(sampleFixRecommendations.length).toBeGreaterThanOrEqual(2);
    const ids = new Set(sampleOpportunities.map((o) => o.id));
    for (const fix of sampleFixRecommendations) {
      expect(ids.has(fix.opportunityId)).toBe(true);
    }
    expect(sampleFixRecommendations[0]?.priority).toBe(1);
  });

  it("bundles demo payload", () => {
    expect(sampleReportDemo.visibilityScore).toBeGreaterThan(0);
    expect(sampleReportDemo.businessName).toMatch(/Northline/);
  });
});