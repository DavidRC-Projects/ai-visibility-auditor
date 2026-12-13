import { describe, expect, it } from "vitest";

import {
  accessTokensMatch,
  generateReportAccessToken,
  hashReportAccessToken,
} from "./access-token";

describe("report access token", () => {
  it("generates distinct tokens", () => {
    const a = generateReportAccessToken();
    const b = generateReportAccessToken();
    expect(a).not.toBe(b);
    expect(a.length).toBeGreaterThan(20);
  });

  it("hashes deterministically", () => {
    const token = "test-token-value";
    expect(hashReportAccessToken(token)).toBe(hashReportAccessToken(token));
  });

  it("matches with timing-safe compare", () => {
    const token = generateReportAccessToken();
    const hash = hashReportAccessToken(token);
    expect(accessTokensMatch(token, hash)).toBe(true);
    expect(accessTokensMatch(`${token}x`, hash)).toBe(false);
  });
});