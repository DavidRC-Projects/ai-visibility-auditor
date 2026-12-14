import { describe, expect, it } from "vitest";

import { decideFreeScanRateLimit, FREE_SCAN_RATE_LIMITS } from "./rate-limit";

describe("decideFreeScanRateLimit", () => {
  it("allows when under email and IP caps", () => {
    expect(
      decideFreeScanRateLimit({
        emailScansLast24h: 0,
        ipScansLast24h: 0,
      }),
    ).toEqual({ allowed: true });
  });

  it("blocks when email cap exceeded", () => {
    const result = decideFreeScanRateLimit({
      emailScansLast24h: FREE_SCAN_RATE_LIMITS.maxPerEmailPer24h,
      ipScansLast24h: 0,
    });
    expect(result.allowed).toBe(false);
    if (!result.allowed) {
      expect(result.reason).toMatch(/email/i);
    }
  });

  it("blocks when IP cap exceeded", () => {
    const result = decideFreeScanRateLimit({
      emailScansLast24h: 0,
      ipScansLast24h: FREE_SCAN_RATE_LIMITS.maxPerIpPer24h,
    });
    expect(result.allowed).toBe(false);
    if (!result.allowed) {
      expect(result.reason).toMatch(/IP/i);
    }
  });
});