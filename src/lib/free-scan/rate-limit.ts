export const FREE_SCAN_RATE_LIMITS = {
  maxPerEmailPer24h: 3,
  maxPerIpPer24h: 10,
} as const;

export type FreeScanRateLimitInput = {
  emailScansLast24h: number;
  ipScansLast24h: number;
};

export type FreeScanRateLimitDecision =
  | { allowed: true }
  | { allowed: false; reason: string };

export function decideFreeScanRateLimit(
  input: FreeScanRateLimitInput,
): FreeScanRateLimitDecision {
  if (input.emailScansLast24h >= FREE_SCAN_RATE_LIMITS.maxPerEmailPer24h) {
    return {
      allowed: false,
      reason:
        "Too many free scans for this email in the last 24 hours. Try again tomorrow or purchase a full report.",
    };
  }
  if (input.ipScansLast24h >= FREE_SCAN_RATE_LIMITS.maxPerIpPer24h) {
    return {
      allowed: false,
      reason:
        "Too many free scans from this IP address in the last 24 hours. Please try again later.",
    };
  }
  return { allowed: true };
}