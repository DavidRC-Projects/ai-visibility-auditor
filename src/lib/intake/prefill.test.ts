import { describe, expect, it } from "vitest";

import { intakePrefillFromSearchParams } from "./prefill";

describe("intakePrefillFromSearchParams", () => {
  it("returns undefined without upgrade flag", () => {
    expect(intakePrefillFromSearchParams({ businessName: "A" })).toBeUndefined();
  });

  it("passes through upgrade fields", () => {
    expect(
      intakePrefillFromSearchParams({
        upgrade: "1",
        freeScanId: "11111111-1111-4111-8111-111111111111",
        businessName: "Biz",
        website: "https://example.com",
        industry: "Plumbing",
        location: "Manchester",
      }),
    ).toMatchObject({ freeScanId: "11111111-1111-4111-8111-111111111111", industry: "Plumbing" });
  });
});