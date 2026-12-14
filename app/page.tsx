import { MarketingHome } from "@/src/components/brand/marketing-home";
import { getPaymentsProvider } from "@/src/lib/payments/config";

export const instant = false;

type PageProps = {
  searchParams: Promise<{
    businessName?: string;
    website?: string;
    upgrade?: string;
  }>;
};

export default async function Home({ searchParams }: PageProps) {
  const params = await searchParams;
  const devCheckout = getPaymentsProvider() === "none";

  const intakePrefill =
    params.upgrade === "1"
      ? {
          businessName: params.businessName,
          website: params.website,
        }
      : undefined;

  return <MarketingHome devCheckout={devCheckout} intakePrefill={intakePrefill} />;
}