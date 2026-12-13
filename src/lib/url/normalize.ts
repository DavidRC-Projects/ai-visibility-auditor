export function normalizeWebsiteHost(hostname: string): string {
  const lower = hostname.trim().toLowerCase();
  return lower.startsWith("www.") ? lower.slice(4) : lower;
}

export function registrableDomain(host: string): string {
  const normalized = normalizeWebsiteHost(host);
  const parts = normalized.split(".").filter(Boolean);
  if (parts.length <= 2) {
    return normalized;
  }
  // Simplified UK/common TLD handling for MVP (e.g. example.co.uk)
  const lastTwo = parts.slice(-2).join(".");
  const commonSecondLevel = new Set([
    "co.uk",
    "org.uk",
    "gov.uk",
    "ac.uk",
    "com.au",
    "co.nz",
  ]);
  if (commonSecondLevel.has(lastTwo) && parts.length >= 3) {
    return parts.slice(-3).join(".");
  }
  return parts.slice(-2).join(".");
}