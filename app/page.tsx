import type { Metadata } from "next";

import { MarketingHome } from "@/src/components/brand/marketing-home";
import { JsonLdScripts } from "@/src/components/seo/json-ld";
import { getPaymentsProvider } from "@/src/lib/payments/config";
import { buildHomeJsonLd } from "@/src/lib/seo/json-ld";
import {
  HOME_META_DESCRIPTION,
  HOME_META_TITLE,
} from "@/src/lib/seo/seo-copy";
import { intakePrefillFromSearchParams } from "@/src/lib/intake/prefill";
import { getSiteUrl } from "@/src/lib/seo/site-url";

export const instant = false;

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  title: { absolute: HOME_META_TITLE },
  description: HOME_META_DESCRIPTION,
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: HOME_META_TITLE,
    description: HOME_META_DESCRIPTION,
    url: siteUrl,
  },
  twitter: {
    title: HOME_META_TITLE,
    description: HOME_META_DESCRIPTION,
  },
};

type PageProps = {
  searchParams: Promise<{
    businessName?: string;
    website?: string;
    industry?: string;
    location?: string;
    serviceFocus?: string;
    freeScanId?: string;
    upgrade?: string;
  }>;
};

export default async function Home({ searchParams }: PageProps) {
  const params = await searchParams;
  const devCheckout = getPaymentsProvider() === "none";

  const intakePrefill = intakePrefillFromSearchParams(params);

  return (
    <>
      <JsonLdScripts data={buildHomeJsonLd()} />
      <MarketingHome devCheckout={devCheckout} intakePrefill={intakePrefill} />
    </>
  );
}