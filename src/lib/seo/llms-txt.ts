import { PRODUCT_NAME, PRODUCT_REPORT_LABEL, PRODUCT_TAGLINE } from "@/src/lib/brand/product";
import { customerFacingProviderList } from "@/src/lib/research/methodology";
import { aboutCopy, deliverables } from "@/src/lib/marketing/transparency";
import { getSiteUrl } from "./site-url";

/** Markdown index for LLM agents (llms.txt spec). */
export function buildLlmsTxt(): string {
  const base = getSiteUrl();
  return `# ${PRODUCT_NAME}

> ${PRODUCT_TAGLINE}

Base URL: ${base}/

${PRODUCT_NAME} is a transparency-first GEO (generative engine optimisation) product for local and service businesses. We test how ${customerFacingProviderList()} answer customer-style questions, compare mentions of your business against competitors, and deliver a fix plan tied to missed queries. Results are snapshots of API tests, not guaranteed search rankings.

## Start here

- [Marketing homepage](${base}/): free scan, paid report, methodology, sample report, privacy
- [About and GEO explainer](${base}/#about): ${aboutCopy.headline}
- [How the audit works](${base}/#how-it-works): crawl, questions, provider tests, opportunities, fix plan
- [What you receive](${base}/#deliverables): ${deliverables.freeScan.title} and ${deliverables.paidReport.title}
- [Methodology](${base}/#methodology): what OpenAI and Gemini API tests measure and do not measure
- [Sample report](${base}/#result): illustrative Northline Plumbing demo
- [Limitations](${base}/#limitations): snapshots, not guaranteed rankings
- [Privacy and data](${base}/#privacy): retention, payments, crawl scope

## Products

- [Free scan](${base}/#free-scan): lite crawl plus two sample API questions; email required; no account
- [Full report](${base}/#intake): ${PRODUCT_REPORT_LABEL}; ten questions; PDF while active

## Optional

- [Sign in](${base}/login): access My reports after purchase
`;
}