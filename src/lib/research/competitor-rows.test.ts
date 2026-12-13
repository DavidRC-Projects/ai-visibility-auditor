import { describe, expect, it } from "vitest";

import {
  competitorWebsiteHost,
  filterCompetitorCandidates,
  mapCompetitorToDbRow,
} from "./competitor-rows";

describe("competitorWebsiteHost", () => {
  it("normalizes a valid https URL", () => {
    expect(competitorWebsiteHost("https://www.example.com/about")).toBe(
      "example.com",
    );
  });

  it("returns null for invalid URLs without throwing", () => {
    expect(competitorWebsiteHost("not-a-url")).toBeNull();
    expect(competitorWebsiteHost(null)).toBeNull();
  });
});

describe("filterCompetitorCandidates", () => {
  it("removes empty names and the customer business", () => {
    const result = filterCompetitorCandidates(
      [
        {
          businessName: "Example Plumbing Ltd",
          websiteUrl: null,
          location: "London",
          services: [],
          selectionReason: "x",
          discoverySource: "test",
          displayOrder: 1,
        },
        {
          businessName: "   ",
          websiteUrl: null,
          location: "London",
          services: [],
          selectionReason: "x",
          discoverySource: "test",
          displayOrder: 2,
        },
        {
          businessName: "Rival Co",
          websiteUrl: null,
          location: "London",
          services: [],
          selectionReason: "x",
          discoverySource: "test",
          displayOrder: 3,
        },
      ],
      "Example Plumbing Ltd",
    );

    expect(result).toHaveLength(1);
    expect(result[0].businessName).toBe("Rival Co");
  });
});

describe("mapCompetitorToDbRow", () => {
  it("maps fields for database insert", () => {
    const row = mapCompetitorToDbRow("rep-1", {
      businessName: "  Rival Co ",
      websiteUrl: "https://rival.example.com",
      location: "London",
      services: ["plumbing"],
      selectionReason: "overlap",
      discoverySource: "test",
      displayOrder: 1,
    });

    expect(row.report_id).toBe("rep-1");
    expect(row.business_name).toBe("Rival Co");
    expect(row.website_host).toBe("rival.example.com");
  });
});