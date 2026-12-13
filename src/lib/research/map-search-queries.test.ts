import { describe, expect, it } from "vitest";

import { generateSearchQuestions } from "./question-set";
import { mapSearchQueriesToDbRows } from "./map-search-queries";

describe("mapSearchQueriesToDbRows", () => {
  it("maps generated questions to unique DB rows", () => {
    const questions = generateSearchQuestions({
      industry: "Plumbing",
      location: "London",
      businessName: "Example Plumbing Ltd",
    });

    const rows = mapSearchQueriesToDbRows("report-1", questions);
    expect(rows).toHaveLength(10);
    expect(new Set(rows.map((r) => r.query_text)).size).toBe(10);
    for (const row of rows) {
      expect(row.report_id).toBe("report-1");
      expect(row.is_branded).toBe(false);
    }
  });

  it("rejects duplicate query text", () => {
    expect(() =>
      mapSearchQueriesToDbRows("report-1", [
        {
          queryText: "Same question?",
          category: "discovery",
          isBranded: false,
          displayOrder: 1,
        },
        {
          queryText: "Same question?",
          category: "recommendation",
          isBranded: false,
          displayOrder: 2,
        },
      ]),
    ).toThrow(/Duplicate query text/);
  });

  it("rejects branded queries", () => {
    expect(() =>
      mapSearchQueriesToDbRows("report-1", [
        {
          queryText: "Is Example Plumbing good?",
          category: "discovery",
          isBranded: true,
          displayOrder: 1,
        },
      ]),
    ).toThrow(/Branded queries/);
  });
});