import { load } from "cheerio";

import {
  SAFE_URL_LIMITS,
  assertDnsSafe,
  parseAndValidateUrlInput,
  type DnsLookupFn,
} from "@/src/lib/url/safe-url";
import { registrableDomain } from "@/src/lib/url/normalize";
import { CRAWLER_USER_AGENT } from "./user-agent";
import { normalizePageUrl } from "./normalize-url";

export type FetchedPage = {
  url: string;
  normalizedUrl: string;
  httpStatus: number;
  html: string;
  finalUrl: string;
};

export type PageExtraction = {
  pageTitle: string | null;
  metaDescription: string | null;
  headings: { level: number; text: string }[];
  canonicalUrl: string | null;
  jsonLd: unknown[] | null;
  internalLinks: string[];
};

export type FetchPageResult =
  | { ok: true; page: FetchedPage; extraction: PageExtraction }
  | { ok: false; normalizedUrl: string; error: string; httpStatus?: number };

async function defaultDnsLookup(hostname: string) {
  const { lookup } = await import("node:dns/promises");
  const results = await lookup(hostname, { all: true, verbatim: true });
  return results.map((r) => ({ address: r.address, family: r.family }));
}

export async function fetchAndExtractPage(
  startUrl: string,
  options: {
    allowedRegistrableDomain: string;
    dnsLookup?: DnsLookupFn;
    signal?: AbortSignal;
  },
): Promise<FetchPageResult> {
  const dnsLookup = options.dnsLookup ?? defaultDnsLookup;
  let currentUrl: URL;

  try {
    currentUrl = parseAndValidateUrlInput(startUrl);
  } catch (err) {
    return {
      ok: false,
      normalizedUrl: startUrl,
      error: err instanceof Error ? err.message : "Invalid URL",
    };
  }

  if (registrableDomain(currentUrl.hostname) !== options.allowedRegistrableDomain) {
    return {
      ok: false,
      normalizedUrl: normalizePageUrl(currentUrl),
      error: "URL is outside the allowed site",
    };
  }

  let redirectCount = 0;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), SAFE_URL_LIMITS.timeoutMs);
  const signal = options.signal ?? controller.signal;

  try {
    while (true) {
      await assertDnsSafe(currentUrl.hostname, dnsLookup);

      let response: Response;
      try {
        response = await fetch(currentUrl.toString(), {
          method: "GET",
          redirect: "manual",
          signal,
          headers: {
            "User-Agent": CRAWLER_USER_AGENT,
            Accept: "text/html,application/xhtml+xml",
          },
        });
      } catch {
        return {
          ok: false,
          normalizedUrl: normalizePageUrl(currentUrl),
          error: "Request failed or timed out",
        };
      }

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        if (!location) {
          return {
            ok: false,
            normalizedUrl: normalizePageUrl(currentUrl),
            error: "Redirect without location",
            httpStatus: response.status,
          };
        }
        redirectCount += 1;
        if (redirectCount > SAFE_URL_LIMITS.maxRedirects) {
          return {
            ok: false,
            normalizedUrl: normalizePageUrl(currentUrl),
            error: "Too many redirects",
          };
        }
        currentUrl = new URL(location, currentUrl);
        if (registrableDomain(currentUrl.hostname) !== options.allowedRegistrableDomain) {
          return {
            ok: false,
            normalizedUrl: normalizePageUrl(currentUrl),
            error: "Redirect left the business domain",
          };
        }
        continue;
      }

      if (response.status < 200 || response.status >= 300) {
        return {
          ok: false,
          normalizedUrl: normalizePageUrl(currentUrl),
          error: `HTTP ${response.status}`,
          httpStatus: response.status,
        };
      }

      const contentLength = response.headers.get("content-length");
      if (contentLength && Number(contentLength) > SAFE_URL_LIMITS.maxBodyBytes) {
        return {
          ok: false,
          normalizedUrl: normalizePageUrl(currentUrl),
          error: "Response too large",
          httpStatus: response.status,
        };
      }

      const html = await readBodyAsText(response, SAFE_URL_LIMITS.maxBodyBytes);
      if (html === null) {
        return {
          ok: false,
          normalizedUrl: normalizePageUrl(currentUrl),
          error: "Response too large",
          httpStatus: response.status,
        };
      }

      const finalUrl = currentUrl.toString();
      const normalizedUrl = normalizePageUrl(currentUrl);
      const extraction = extractFromHtml(html, currentUrl);

      return {
        ok: true,
        page: {
          url: startUrl,
          normalizedUrl,
          httpStatus: response.status,
          html,
          finalUrl,
        },
        extraction,
      };
    }
  } finally {
    clearTimeout(timeout);
  }
}

async function readBodyAsText(
  response: Response,
  maxBytes: number,
): Promise<string | null> {
  if (!response.body) {
    return "";
  }
  const reader = response.body.getReader();
  const chunks: Uint8Array[] = [];
  let size = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > maxBytes) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }

  const buffer = Buffer.concat(chunks);
  return buffer.toString("utf8");
}

export function extractFromHtml(html: string, base: URL): PageExtraction {
  const $ = load(html);
  const pageTitle = $("title").first().text().trim() || null;
  const metaDescription =
    $('meta[name="description"]').attr("content")?.trim() ||
    $('meta[property="og:description"]').attr("content")?.trim() ||
    null;

  const headings: { level: number; text: string }[] = [];
  for (let level = 1; level <= 3; level++) {
    $(`h${level}`).each((_, el) => {
      const text = $(el).text().replace(/\s+/g, " ").trim();
      if (text) headings.push({ level, text });
    });
  }

  const canonicalRaw = $('link[rel="canonical"]').attr("href");
  let canonicalUrl: string | null = null;
  if (canonicalRaw) {
    try {
      canonicalUrl = new URL(canonicalRaw, base).toString();
    } catch {
      canonicalUrl = null;
    }
  }

  const jsonLd: unknown[] = [];
  $('script[type="application/ld+json"]').each((_, el) => {
    const raw = $(el).contents().text();
    if (!raw.trim()) return;
    try {
      jsonLd.push(JSON.parse(raw));
    } catch {
      /* ignore invalid JSON-LD */
    }
  });

  const internalLinks: string[] = [];
  const seen = new Set<string>();
  $("a[href]").each((_, el) => {
    const href = $(el).attr("href");
    if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
      return;
    }
    try {
      const absolute = new URL(href, base);
      if (absolute.protocol !== "http:" && absolute.protocol !== "https:") return;
      const normalized = normalizePageUrl(absolute);
      if (!seen.has(normalized)) {
        seen.add(normalized);
        internalLinks.push(normalized);
      }
    } catch {
      /* skip */
    }
  });

  return {
    pageTitle,
    metaDescription,
    headings,
    canonicalUrl,
    jsonLd: jsonLd.length ? jsonLd : null,
    internalLinks,
  };
}