import "server-only";

import { registrableDomain } from "@/src/lib/url/normalize";
import { createAdminClient } from "@/src/lib/supabase/admin";
import { fetchAndExtractPage } from "./fetch-page";
import { normalizePageUrl, pathPriorityScore } from "./normalize-url";

export const MAX_CRAWL_PAGES = 20;

type QueueItem = { url: string; priority: number };

export type CrawlSummary = {
  pagesAttempted: number;
  pagesStored: number;
  blockedOrFailed: number;
};

export async function crawlReportWebsite(reportId: string): Promise<CrawlSummary> {
  const admin = createAdminClient();

  const { data: report, error } = await admin
    .from("reports")
    .select(
      `
      id,
      businesses ( website_url, name, industry, location, service_focus )
    `,
    )
    .eq("id", reportId)
    .single();

  if (error || !report) {
    throw new Error(`Report not found: ${error?.message ?? reportId}`);
  }

  const business = Array.isArray(report.businesses)
    ? report.businesses[0]
    : report.businesses;

  if (!business?.website_url) {
    throw new Error("Report business has no website URL");
  }

  const seedUrl = business.website_url;
  const allowedDomain = registrableDomain(new URL(seedUrl).hostname);

  const queue: QueueItem[] = [
    { url: seedUrl, priority: pathPriorityScore(new URL(seedUrl).pathname) },
  ];
  const scheduled = new Set<string>([normalizePageUrl(new URL(seedUrl))]);
  const visited = new Set<string>();

  let pagesAttempted = 0;
  let pagesStored = 0;
  let blockedOrFailed = 0;

  while (queue.length > 0 && pagesStored < MAX_CRAWL_PAGES) {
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
      await admin.from("website_pages").upsert(
        {
          report_id: reportId,
          url: next.url,
          normalized_url: result.normalizedUrl,
          http_status: result.httpStatus ?? null,
          fetch_error: result.error,
          headings: [],
          internal_links: [],
        },
        { onConflict: "report_id,normalized_url" },
      );
      continue;
    }

    pagesStored += 1;

    await admin.from("website_pages").upsert(
      {
        report_id: reportId,
        url: result.page.url,
        normalized_url: result.page.normalizedUrl,
        http_status: result.page.httpStatus,
        page_title: result.extraction.pageTitle,
        meta_description: result.extraction.metaDescription,
        headings: result.extraction.headings,
        canonical_url: result.extraction.canonicalUrl,
        json_ld: result.extraction.jsonLd,
        internal_links: result.extraction.internalLinks,
        fetch_error: null,
      },
      { onConflict: "report_id,normalized_url" },
    );

    for (const link of result.extraction.internalLinks) {
      if (pagesStored + queue.length >= MAX_CRAWL_PAGES * 3) break;
      if (visited.has(link) || scheduled.has(link)) continue;
      if (registrableDomain(new URL(link).hostname) !== allowedDomain) continue;

      scheduled.add(link);
      queue.push({
        url: link,
        priority: pathPriorityScore(new URL(link).pathname),
      });
    }
  }

  const profile = await buildProfileFromPages({
    business,
    reportId,
  });

  await admin.from("report_profiles").upsert(
    {
      report_id: reportId,
      profile,
      confirmation_source: "auto",
    },
    { onConflict: "report_id" },
  );

  return { pagesAttempted, pagesStored, blockedOrFailed };
}

async function buildProfileFromPages(options: {
  business: {
    name: string;
    industry: string;
    location: string;
    service_focus: string | null;
    website_url: string;
  };
  reportId: string;
}) {
  const admin = createAdminClient();
  const { data: pages } = await admin
    .from("website_pages")
    .select("page_title, meta_description, headings, json_ld, fetch_error")
    .eq("report_id", options.reportId)
    .order("crawled_at", { ascending: true });

  const titles = new Set<string>();
  const topicHeadings: string[] = [];
  const schemaTypes: string[] = [];

  for (const page of pages ?? []) {
    if (page.fetch_error) continue;
    if (page.page_title) titles.add(page.page_title);
    const headings = page.headings as { level: number; text: string }[] | null;
    for (const h of headings ?? []) {
      if (h.level <= 2 && h.text.length < 120) {
        topicHeadings.push(h.text);
      }
    }
    collectSchemaTypes(page.json_ld, schemaTypes);
  }

  return {
    identity: {
      businessName: options.business.name,
      industry: options.business.industry,
      primaryLocation: options.business.location,
      website: options.business.website_url,
      customerServiceFocus: options.business.service_focus,
    },
    extraction: {
      pageTitles: [...titles].slice(0, 20),
      topicHeadings: [...new Set(topicHeadings)].slice(0, 30),
      schemaTypes: [...new Set(schemaTypes)],
      pagesCrawled: (pages ?? []).filter((p) => !p.fetch_error).length,
      pagesWithErrors: (pages ?? []).filter((p) => p.fetch_error).length,
    },
    confirmedServices: [] as { name: string; source: string; confidence: string }[],
    inferredServices: [] as { name: string; source: string; confidence: string }[],
    version: 1,
  };
}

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