import { describe, expect, it } from "vitest";

import { PRODUCT_NAME } from "@/src/lib/brand/product";
import { buildLlmsTxt } from "./llms-txt";

describe("buildLlmsTxt", () => {
  it("includes brand, base URL, and key homepage anchors", () => {
    process.env.NEXT_PUBLIC_APP_URL = "https://example.com";
    const text = buildLlmsTxt();
    expect(text).toMatch(new RegExp(`^# ${PRODUCT_NAME}`, "m"));
    expect(text).toContain("Base URL: https://example.com/");
    expect(text).toContain("/#about");
    expect(text).toContain("/#methodology");
    expect(text).toContain("GEO");
  });
});