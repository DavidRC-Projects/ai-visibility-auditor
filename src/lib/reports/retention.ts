export const REPORT_RETENTION_DAYS = 30;

export function reportExpiresAt(from: Date = new Date()): Date {
  const expires = new Date(from);
  expires.setUTCDate(expires.getUTCDate() + REPORT_RETENTION_DAYS);
  return expires;
}

export function isReportExpired(expiresAt: string | Date, now: Date = new Date()): boolean {
  const end = expiresAt instanceof Date ? expiresAt : new Date(expiresAt);
  return end.getTime() <= now.getTime();
}

export function formatReportExpiry(expiresAt: string | Date): string {
  const end = expiresAt instanceof Date ? expiresAt : new Date(expiresAt);
  return end.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}