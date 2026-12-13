import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

import { CRAWLER_USER_AGENT } from "@/src/lib/crawler/user-agent";
import { normalizeWebsiteHost, registrableDomain } from "./normalize";

export type SafeUrlErrorCode =
  | "invalid_scheme"
  | "invalid_url"
  | "userinfo_present"
  | "empty_host"
  | "blocked_hostname"
  | "blocked_port"
  | "single_label_host"
  | "dns_failure"
  | "private_ip"
  | "too_many_redirects"
  | "request_timeout"
  | "response_too_large"
  | "http_error"
  | "domain_mismatch";

export class SafeUrlError extends Error {
  readonly code: SafeUrlErrorCode;

  constructor(code: SafeUrlErrorCode, message: string) {
    super(message);
    this.name = "SafeUrlError";
    this.code = code;
  }
}

const METADATA_HOSTNAMES = new Set([
  "metadata.google.internal",
  "metadata.goog",
]);

const BLOCKED_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "0.0.0.0",
]);

export const SAFE_URL_LIMITS = {
  maxRedirects: 5,
  timeoutMs: 10_000,
  maxBodyBytes: 1_048_576,
  allowedPorts: new Set([80, 443]),
} as const;

export type DnsLookupFn = (
  hostname: string,
) => Promise<{ address: string; family: number }[]>;

export type FetchFn = typeof fetch;

function isPrivateOrReservedIp(ip: string): boolean {
  if (ip === "::1" || ip === "0:0:0:0:0:0:0:1") {
    return true;
  }

  const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  const ipv4 = mapped ? mapped[1] : isIP(ip) === 4 ? ip : null;

  if (ipv4) {
    const [a, b] = ipv4.split(".").map(Number);
    if (a === 10) return true;
    if (a === 127) return true;
    if (a === 0) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a >= 224) return true;
    return false;
  }

  const lower = ip.toLowerCase();
  if (lower.startsWith("fc") || lower.startsWith("fd")) return true;
  if (lower.startsWith("fe80")) return true;
  if (lower === "::") return true;

  return false;
}

function assertHostnameAllowed(hostname: string): void {
  const host = normalizeWebsiteHost(hostname);

  if (BLOCKED_HOSTNAMES.has(host)) {
    throw new SafeUrlError("blocked_hostname", "Hostname is not allowed");
  }
  if (METADATA_HOSTNAMES.has(host)) {
    throw new SafeUrlError("blocked_hostname", "Hostname is not allowed");
  }
  if (host.endsWith(".localhost") || host.endsWith(".local")) {
    throw new SafeUrlError("blocked_hostname", "Hostname is not allowed");
  }

  const ipVersion = isIP(host);
  if (ipVersion === 4 || ipVersion === 6) {
    if (isPrivateOrReservedIp(host)) {
      throw new SafeUrlError("private_ip", "Target resolves to a private address");
    }
    return;
  }

  if (!host.includes(".")) {
    throw new SafeUrlError("single_label_host", "Hostname must include a public domain");
  }
}

export async function assertDnsSafe(
  hostname: string,
  dnsLookup: DnsLookupFn,
): Promise<void> {
  assertHostnameAllowed(hostname);

  const ipVersion = isIP(normalizeWebsiteHost(hostname));
  if (ipVersion === 4 || ipVersion === 6) {
    return;
  }

  let addresses: { address: string; family: number }[];
  try {
    addresses = await dnsLookup(hostname);
  } catch {
    throw new SafeUrlError("dns_failure", "Could not resolve hostname");
  }

  if (addresses.length === 0) {
    throw new SafeUrlError("dns_failure", "Could not resolve hostname");
  }

  for (const { address } of addresses) {
    if (isPrivateOrReservedIp(address)) {
      throw new SafeUrlError("private_ip", "Target resolves to a private address");
    }
  }
}

export function parseAndValidateUrlInput(raw: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(raw.trim());
  } catch {
    throw new SafeUrlError("invalid_url", "URL is not valid");
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw new SafeUrlError("invalid_scheme", "Only HTTP and HTTPS URLs are allowed");
  }
  if (parsed.username || parsed.password) {
    throw new SafeUrlError("userinfo_present", "URLs with credentials are not allowed");
  }
  if (!parsed.hostname) {
    throw new SafeUrlError("empty_host", "URL must include a hostname");
  }

  const port = parsed.port
    ? Number(parsed.port)
    : parsed.protocol === "https:"
      ? 443
      : 80;

  if (!SAFE_URL_LIMITS.allowedPorts.has(port)) {
    throw new SafeUrlError("blocked_port", "Only ports 80 and 443 are allowed");
  }

  return parsed;
}

export async function validateUrlForSubmission(
  raw: string,
  options?: { dnsLookup?: DnsLookupFn },
): Promise<{ url: URL; submittedRegistrableDomain: string }> {
  const url = parseAndValidateUrlInput(raw);
  const dnsLookup = options?.dnsLookup ?? defaultDnsLookup;
  await assertDnsSafe(url.hostname, dnsLookup);

  return {
    url,
    submittedRegistrableDomain: registrableDomain(url.hostname),
  };
}

async function defaultDnsLookup(hostname: string) {
  const results = await lookup(hostname, { all: true, verbatim: true });
  return results.map((r) => ({ address: r.address, family: r.family }));
}

export type ProbeWebsiteResult =
  | {
      ok: true;
      finalUrl: URL;
      finalRegistrableDomain: string;
      domainMismatch: boolean;
      statusCode: number;
    }
  | { ok: false; error: SafeUrlError };

export async function probeWebsiteUrl(
  raw: string,
  options?: {
    dnsLookup?: DnsLookupFn;
    fetchImpl?: FetchFn;
    signal?: AbortSignal;
  },
): Promise<ProbeWebsiteResult> {
  const dnsLookup = options?.dnsLookup ?? defaultDnsLookup;
  const fetchImpl = options?.fetchImpl ?? fetch;

  let submitted: { url: URL; submittedRegistrableDomain: string };
  try {
    submitted = await validateUrlForSubmission(raw, { dnsLookup });
  } catch (err) {
    if (err instanceof SafeUrlError) {
      return { ok: false, error: err };
    }
    throw err;
  }

  let currentUrl = submitted.url;
  let redirectCount = 0;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), SAFE_URL_LIMITS.timeoutMs);
  const signal = options?.signal ?? controller.signal;

  try {
    while (true) {
      await assertDnsSafe(currentUrl.hostname, dnsLookup);

      let response: Response;
      try {
        response = await fetchImpl(currentUrl.toString(), {
          method: "GET",
          redirect: "manual",
          signal,
          headers: {
            "User-Agent": CRAWLER_USER_AGENT,
            Accept: "text/html,application/xhtml+xml",
          },
        });
      } catch (err) {
        if (signal.aborted) {
          return {
            ok: false,
            error: new SafeUrlError("request_timeout", "Request timed out"),
          };
        }
        throw err;
      }

      const contentLength = response.headers.get("content-length");
      if (contentLength && Number(contentLength) > SAFE_URL_LIMITS.maxBodyBytes) {
        return {
          ok: false,
          error: new SafeUrlError("response_too_large", "Response exceeds size limit"),
        };
      }

      if (response.status >= 300 && response.status < 400) {
        const location = response.headers.get("location");
        if (!location) {
          return {
            ok: false,
            error: new SafeUrlError("http_error", "Redirect missing Location header"),
          };
        }
        redirectCount += 1;
        if (redirectCount > SAFE_URL_LIMITS.maxRedirects) {
          return {
            ok: false,
            error: new SafeUrlError("too_many_redirects", "Too many redirects"),
          };
        }
        try {
          currentUrl = new URL(location, currentUrl);
        } catch {
          return {
            ok: false,
            error: new SafeUrlError("invalid_url", "Invalid redirect URL"),
          };
        }
        try {
          parseAndValidateUrlInput(currentUrl.toString());
        } catch (err) {
          if (err instanceof SafeUrlError) {
            return { ok: false, error: err };
          }
          throw err;
        }
        continue;
      }

      if (response.status < 200 || response.status >= 300) {
        return {
          ok: false,
          error: new SafeUrlError(
            "http_error",
            `Website returned HTTP ${response.status}`,
          ),
        };
      }

      const body = await readBodyWithLimit(response, SAFE_URL_LIMITS.maxBodyBytes);
      if (body.truncated) {
        return {
          ok: false,
          error: new SafeUrlError("response_too_large", "Response exceeds size limit"),
        };
      }

      const finalRegistrableDomain = registrableDomain(currentUrl.hostname);
      const domainMismatch =
        finalRegistrableDomain !== submitted.submittedRegistrableDomain;

      return {
        ok: true,
        finalUrl: currentUrl,
        finalRegistrableDomain,
        domainMismatch,
        statusCode: response.status,
      };
    }
  } catch (err) {
    if (err instanceof SafeUrlError) {
      return { ok: false, error: err };
    }
  } finally {
    clearTimeout(timeout);
  }

  return {
    ok: false,
    error: new SafeUrlError("http_error", "Could not reach website"),
  };
}

async function readBodyWithLimit(
  response: Response,
  maxBytes: number,
): Promise<{ truncated: boolean }> {
  if (!response.body) {
    return { truncated: false };
  }

  const reader = response.body.getReader();
  let received = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      return { truncated: false };
    }
    received += value.byteLength;
    if (received > maxBytes) {
      await reader.cancel();
      return { truncated: true };
    }
  }
}