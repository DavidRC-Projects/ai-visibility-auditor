import { describe, expect, it } from "vitest";

import { generateFreeScanQuestions, generateSearchQuestions } from "./question-set";

describe("generateFreeScanQuestions", () => {
  it("returns two non-branded questions from the paid set", () => {
    const paid = generateSearchQuestions({
      industry: "Plumbing",
      location: "Manchester",
      businessName: "Northline Plumbing",
    });
    const free = generateFreeScanQuestions({
      industry: "Plumbing",
      location: "Manchester",
      businessName: "Northline Plumbing",
    });
    expect(free).toHaveLength(2);
    expect(free.every((q) => !q.isBranded)).toBe(true);
    expect(free.map((q) => q.queryText)).toEqual(
      paid.slice(0, 2).map((q) => q.queryText),
    );
  });
});