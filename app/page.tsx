import { MarketingHome } from "@/src/components/brand/marketing-home";
import { getPaymentsProvider } from "@/src/lib/payments/config";

export default function Home() {
  const devCheckout = getPaymentsProvider() === "none";

  return <MarketingHome devCheckout={devCheckout} />;
}