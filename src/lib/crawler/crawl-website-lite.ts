import { registrableDomain } from "@/src/lib/url/normalize";
import { fetchAndExtractPage } from "./fetch-page";
import { normalizePageUrl, pathPriorityScore } from "./normalize-url";

export const FREE_SCAN_MAX_PAGES = 5;

type QueueItem = { url: string; priority: number };

type StoredPage = {
  pageTitle: string | null;
  metaDescription: string | null;
  headings: { level: number; text: string }[];
  jsonLd: unknown;
};

export type CrawlWebsiteLiteSummary = {
  pagesAttempted: number;
  pagesStored: number;
  blockedOrFailed: number;
  sampleTitle: string | null;
  sampleDescription: string | null;
  topicHeadings: string[];
  schemaTypes: string[];
};

function collectSchemaTypes(jsonLd: unknown, out: string[]) {
  if (!jsonLd) return;
  const items = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
  for (const item of items) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const typeVal = record["@type"];
    if (typeof typeVal === "string") out.push(typeVal);
    if (Array.isArray(typeVal)) {
      for (const t of typeVal) {
        if (typeof t === "string") out.push(t);
      }
    }
    if (record["@graph"] && Array.isArray(record["@graph"])) {
      collectSchemaTypes(record["@graph"], out);
    }
  }
}

export async function crawlWebsiteLite(
  seedUrl: string,
  maxPages = FREE_SCAN_MAX_PAGES,
): Promise<CrawlWebsiteLiteSummary> {
  const allowedDomain = registrableDomain(new URL(seedUrl).hostname);
  const queue: QueueItem[] = [
    { url: seedUrl, priority: pathPriorityScore(new URL(seedUrl).pathname) },
  ];
  const scheduled = new Set<string>([normalizePageUrl(new URL(seedUrl))]);
  const visited = new Set<string>();
  const storedPages: StoredPage[] = [];

  let pagesAttempted = 0;
  let pagesStored = 0;
  let blockedOrFailed = 0;

  while (queue.length > 0 && pagesStored < maxPages) {
    queue.sort((a, b) => b.priority - a.priority);
    const next = queue.shift();
    if (!next) break;

    const normalized = normalizePageUrl(new URL(next.url));
    if (visited.has(normalized)) continue;
    visited.add(normalized);
    pagesAttempted += 1;

    const result = await fetchAndExtractPage(next.url, {
      allowedRegistrableDomain: allowedDomain,
    });

    if (!result.ok) {
      blockedOrFailed += 1;
      continue;
    }

    pagesStored += 1;
    storedPages.push({
      pageTitle: result.extraction.pageTitle,
      metaDescription: result.extraction.metaDescription,
      headings: result.extraction.headings,
      jsonLd: result.extraction.jsonLd,
    });

    for (const link of result.extraction.internalLinks) {
      if (pagesStored + queue.length >= maxPages * 3) break;
      if (visited.has(link) || scheduled.has(link)) continue;
      if (registrableDomain(new URL(link).hostname) !== allowedDomain) continue;
      scheduled.add(link);
      queue.push({
        url: link,
        priority: pathPriorityScore(new URL(link).pathname),
      });
    }
  }

  const topicHeadings: string[] = [];
  const schemaTypes: string[] = [];
  for (const page of storedPages) {
    for (const h of page.headings) {
      if (h.level <= 2 && h.text.length < 120) {
        topicHeadings.push(h.text);
      }
    }
    collectSchemaTypes(page.jsonLd, schemaTypes);
  }

  const first = storedPages[0];

  return {
    pagesAttempted,
    pagesStored,
    blockedOrFailed,
    sampleTitle: first?.pageTitle ?? null,
    sampleDescription: first?.metaDescription ?? null,
    topicHeadings: [...new Set(topicHeadings)].slice(0, 8),
    schemaTypes: [...new Set(schemaTypes)].slice(0, 8),
  };
}