import { describe, expect, it, vi } from "vitest";

import {
  SafeUrlError,
  parseAndValidateUrlInput,
  probeWebsiteUrl,
  type DnsLookupFn,
} from "./safe-url";

const publicDns: DnsLookupFn = async () => [
  { address: "93.184.216.34", family: 4 },
];

describe("parseAndValidateUrlInput", () => {
  it("rejects non-http schemes", () => {
    expect(() => parseAndValidateUrlInput("ftp://example.com")).toThrow(
      SafeUrlError,
    );
  });

  it("rejects credentials in URL", () => {
    expect(() =>
      parseAndValidateUrlInput("https://user:pass@example.com"),
    ).toThrow(SafeUrlError);
  });

  it("rejects non-standard ports", () => {
    expect(() => parseAndValidateUrlInput("http://example.com:8080")).toThrow(
      SafeUrlError,
    );
  });
});

describe("probeWebsiteUrl", () => {
  it("rejects private IP targets", async () => {
    const dns: DnsLookupFn = async () => [{ address: "127.0.0.1", family: 4 }];
    const result = await probeWebsiteUrl("https://example.com", {
      dnsLookup: dns,
      fetchImpl: vi.fn(),
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("private_ip");
    }
  });

  it("rejects metadata hostnames", async () => {
    const result = await probeWebsiteUrl("https://metadata.google.internal", {
      dnsLookup: publicDns,
      fetchImpl: vi.fn(),
    });
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("blocked_hostname");
    }
  });

  it("detects domain mismatch on redirect", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(
        new Response(null, {
          status: 302,
          headers: { Location: "https://other.example.org/" },
        }),
      )
      .mockResolvedValueOnce(
        new Response("<html>ok</html>", {
          status: 200,
          headers: { "content-type": "text/html" },
        }),
      );

    const result = await probeWebsiteUrl("https://example.com", {
      dnsLookup: publicDns,
      fetchImpl,
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.domainMismatch).toBe(true);
      expect(result.finalRegistrableDomain).toBe("example.org");
    }
  });

  it("blocks redirect to private address", async () => {
    const fetchImpl = vi.fn().mockResolvedValueOnce(
      new Response(null, {
        status: 302,
        headers: { Location: "http://127.0.0.1/" },
      }),
    );

    const result = await probeWebsiteUrl("https://example.com", {
      dnsLookup: publicDns,
      fetchImpl,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("private_ip");
    }
  });

  it("enforces redirect limit", async () => {
    const fetchImpl = vi.fn().mockImplementation(() =>
      Promise.resolve(
        new Response(null, {
          status: 302,
          headers: { Location: "https://example.com/next" },
        }),
      ),
    );

    const result = await probeWebsiteUrl("https://example.com", {
      dnsLookup: publicDns,
      fetchImpl,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("too_many_redirects");
    }
  });
});