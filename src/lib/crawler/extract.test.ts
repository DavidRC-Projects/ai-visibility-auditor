import { describe, expect, it } from "vitest";

import { extractFromHtml } from "./fetch-page";

describe("extractFromHtml", () => {
  it("extracts title, headings, and internal links", () => {
    const html = `<!doctype html>
      <html><head>
        <title>Example Plumbing</title>
        <meta name="description" content="Plumbers in London" />
      </head><body>
        <h1>Emergency plumbers</h1>
        <a href="/contact">Contact</a>
        <a href="https://example.com/services">Services</a>
      </body></html>`;

    const extracted = extractFromHtml(html, new URL("https://example.com/"));
    expect(extracted.pageTitle).toBe("Example Plumbing");
    expect(extracted.metaDescription).toBe("Plumbers in London");
    expect(extracted.headings[0]?.text).toBe("Emergency plumbers");
    expect(extracted.internalLinks.length).toBe(2);
  });
});