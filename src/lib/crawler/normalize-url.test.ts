import { describe, expect, it } from "vitest";

import { normalizePageUrl, pathPriorityScore } from "./normalize-url";

describe("normalizePageUrl", () => {
  it("strips tracking params and trailing slash", () => {
    const normalized = normalizePageUrl(
      new URL("https://www.example.com/about/?utm_source=x&id=1"),
    );
    expect(normalized).toBe("https://example.com/about?id=1");
  });
});

describe("pathPriorityScore", () => {
  it("ranks homepage and about highly", () => {
    expect(pathPriorityScore("/")).toBeGreaterThan(pathPriorityScore("/blog/post"));
    expect(pathPriorityScore("/about-us")).toBeGreaterThan(pathPriorityScore("/random"));
  });
});