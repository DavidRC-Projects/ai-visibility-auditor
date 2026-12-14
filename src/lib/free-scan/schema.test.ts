import { describe, expect, it } from "vitest";

import { freeScanFormSchema } from "./schema";

describe("freeScanFormSchema", () => {
  const valid = {
    businessName: "Acme Plumbing",
    website: "https://www.acmeplumbing.co.uk",
    industry: "Plumbing",
    location: "Manchester, UK",
    email: "owner@acmeplumbing.co.uk",
  };

  it("accepts valid input", () => {
    const parsed = freeScanFormSchema.safeParse(valid);
    expect(parsed.success).toBe(true);
  });

  it("rejects invalid email", () => {
    const parsed = freeScanFormSchema.safeParse({
      ...valid,
      email: "not-an-email",
    });
    expect(parsed.success).toBe(false);
  });

  it("trims required strings", () => {
    const parsed = freeScanFormSchema.parse({
      ...valid,
      businessName: "  Acme  ",
    });
    expect(parsed.businessName).toBe("Acme");
  });
});