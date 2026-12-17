import { describe, expect, it } from "vitest";

import {
  allTransparencyCopyText,
  REPORT_PRICE_DISPLAY,
  REQUIRED_DISCLAIMER_PHRASES,
} from "./transparency";

describe("marketing transparency copy", () => {
  it("includes required disclaimer phrases", () => {
    const blob = allTransparencyCopyText();
    for (const phrase of REQUIRED_DISCLAIMER_PHRASES) {
      expect(blob).toContain(phrase);
    }
  });

  it("formats report price from product constants", () => {
    expect(REPORT_PRICE_DISPLAY).toBe("£19.99");
  });
});