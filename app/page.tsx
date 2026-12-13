import { MarketingHome } from "@/src/components/brand/marketing-home";
import { getSessionUser } from "@/src/lib/auth/session";
import { getPaymentsProvider } from "@/src/lib/payments/config";

export const instant = false;

type PageProps = {
  searchParams: Promise<{ cancelled?: string }>;
};

export default async function Home({ searchParams }: PageProps) {
  const params = await searchParams;
  const devCheckout = getPaymentsProvider() === "none";
  const user = await getSessionUser();

  return (
    <MarketingHome
      checkoutCancelled={params.cancelled === "1"}
      devCheckout={devCheckout}
      accountEmail={user?.email}
    />
  );
}