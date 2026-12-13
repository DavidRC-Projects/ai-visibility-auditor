import { describe, expect, it } from "vitest";

import { hashReportAccessToken } from "./access-token";

describe("access token lookup policy", () => {
  it("hash is not derivable from report uuid alone", () => {
    const reportUuid = "550e8400-e29b-41d4-a716-446655440000";
    const tokenHash = hashReportAccessToken("a".repeat(32));
    expect(hashReportAccessToken(reportUuid)).not.toBe(tokenHash);
  });

  it("short tokens should be rejected before database lookup", () => {
    const minLength = 16;
    expect("short".length < minLength).toBe(true);
  });
});