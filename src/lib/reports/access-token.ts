import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

const TOKEN_BYTE_LENGTH = 32;

export function generateReportAccessToken(): string {
  return randomBytes(TOKEN_BYTE_LENGTH).toString("base64url");
}

export function hashReportAccessToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}

export function accessTokensMatch(token: string, storedHash: string): boolean {
  const computed = hashReportAccessToken(token);
  const a = Buffer.from(computed, "hex");
  const b = Buffer.from(storedHash, "hex");
  if (a.length !== b.length) {
    return false;
  }
  return timingSafeEqual(a, b);
}