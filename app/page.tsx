import { HomeClient } from "@/app/home-client";
import { getPaymentsProvider } from "@/src/lib/payments/config";

export default function Home() {
  const devCheckout = getPaymentsProvider() === "none";

  return <HomeClient devCheckout={devCheckout} />;
}