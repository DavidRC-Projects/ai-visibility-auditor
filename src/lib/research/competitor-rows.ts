import { normalizeWebsiteHost } from "@/src/lib/url/normalize";

export type CompetitorCandidate = {
  businessName: string;
  websiteUrl: string | null;
  location: string | null;
  services: string[];
  selectionReason: string;
  discoverySource: string;
  displayOrder: number;
};

export function competitorWebsiteHost(
  websiteUrl: string | null | undefined,
): string | null {
  if (!websiteUrl?.trim()) {
    return null;
  }
  try {
    return normalizeWebsiteHost(new URL(websiteUrl).hostname);
  } catch {
    return null;
  }
}

export function mapCompetitorToDbRow(
  reportId: string,
  candidate: CompetitorCandidate,
) {
  return {
    report_id: reportId,
    business_name: candidate.businessName.trim(),
    website_url: candidate.websiteUrl,
    website_host: competitorWebsiteHost(candidate.websiteUrl),
    location: candidate.location,
    services: candidate.services,
    selection_reason: candidate.selectionReason,
    discovery_source: candidate.discoverySource,
    display_order: candidate.displayOrder,
  };
}

export function filterCompetitorCandidates(
  candidates: CompetitorCandidate[],
  customerBusinessName: string,
): CompetitorCandidate[] {
  const customer = customerBusinessName.trim().toLowerCase();
  return candidates.filter((c) => {
    const name = c.businessName.trim();
    if (!name) return false;
    if (customer && name.toLowerCase() === customer) return false;
    return true;
  });
}