import { PRODUCT_NAME, PRODUCT_REPORT_LABEL, PRODUCT_TAGLINE } from "@/src/lib/brand/product";
import { privacyFaqs, REPORT_PRICE_DISPLAY } from "@/src/lib/marketing/transparency";
import { getSiteUrl } from "./site-url";

export type JsonLd = Record<string, unknown>;

export function buildHomeJsonLd(): JsonLd[] {
  const siteUrl = getSiteUrl();

  const organization: JsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: PRODUCT_NAME,
    url: siteUrl,
    description: PRODUCT_TAGLINE,
  };

  const webSite: JsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: PRODUCT_NAME,
    url: siteUrl,
    description: PRODUCT_TAGLINE,
    inLanguage: "en-GB",
  };

  const service: JsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: PRODUCT_REPORT_LABEL,
    description:
      "Point-in-time visibility tests across OpenAI and Gemini APIs with competitor gap analysis and a prioritised fix plan.",
    provider: { "@type": "Organization", name: PRODUCT_NAME, url: siteUrl },
    areaServed: { "@type": "Country", name: "United Kingdom" },
    offers: {
      "@type": "Offer",
      price: REPORT_PRICE_DISPLAY.replace("£", ""),
      priceCurrency: "GBP",
      url: `${siteUrl}/#intake`,
      availability: "https://schema.org/InStock",
    },
  };

  const faqPage: JsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: privacyFaqs.slice(0, 6).map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  return [organization, webSite, service, faqPage];
}