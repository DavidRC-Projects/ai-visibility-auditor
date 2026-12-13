import { describe, expect, it } from "vitest";

import { queryContainsBusinessName } from "./business-name-in-query";

describe("queryContainsBusinessName", () => {
  it("matches full business name as words", () => {
    expect(
      queryContainsBusinessName(
        "Is Example Plumbing Ltd reliable in London?",
        "Example Plumbing Ltd",
      ),
    ).toBe(true);
  });

  it("does not treat the word best as a branded query for Best Ltd", () => {
    expect(
      queryContainsBusinessName(
        "Who are the best plumbers in London?",
        "Best Ltd",
      ),
    ).toBe(false);
  });

  it("ignores very short business names", () => {
    expect(queryContainsBusinessName("AC plumbers in London", "AC")).toBe(false);
  });
});