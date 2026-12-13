import { describe, expect, it } from "vitest";

import { generateSearchQuestions } from "./question-set";

describe("generateSearchQuestions", () => {
  it("returns ten non-branded questions", () => {
    const questions = generateSearchQuestions({
      industry: "Plumbing",
      location: "London",
      serviceFocus: "Emergency plumbers, boiler repairs",
      businessName: "Example Plumbing Ltd",
    });

    expect(questions).toHaveLength(10);
    for (const q of questions) {
      expect(q.isBranded).toBe(false);
      expect(q.queryText.toLowerCase()).not.toContain("example plumbing ltd");
    }
  });

  it("uses emergency wording when service focus is urgent", () => {
    const questions = generateSearchQuestions({
      industry: "Plumbing",
      location: "London",
      serviceFocus: "Emergency callouts",
      businessName: "Acme",
    });

    const serviceQ = questions.find((q) => q.category === "service");
    expect(serviceQ?.queryText).toMatch(/emergency/i);
  });

  it("throws when industry or location is missing", () => {
    expect(() =>
      generateSearchQuestions({
        industry: "  ",
        location: "London",
        businessName: "Co",
      }),
    ).toThrow(/Industry and location/);
  });

  it("does not drop questions when the business name is a common word", () => {
    const questions = generateSearchQuestions({
      industry: "Plumbing",
      location: "London",
      businessName: "Best Ltd",
    });
    expect(questions).toHaveLength(10);
    expect(questions.some((q) => /best/i.test(q.queryText))).toBe(true);
  });
});