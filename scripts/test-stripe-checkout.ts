/**
 * Smoke-test Stripe Checkout session creation (uses .env.local Strip_Key).
 */
import "./register-server-only.ts";
import { config } from "dotenv";

config({ path: ".env.local" });

async function main() {
  const { getStripeSecretKey } = await import("../src/lib/stripe/secret-key.ts");
  const { createReportCheckoutSession } = await import(
    "../src/lib/stripe/checkout.ts"
  );

  const key = getStripeSecretKey();
  if (!key) {
    throw new Error("Set Strip_Key or STRIPE_SECRET_KEY in .env.local");
  }

  const { sessionId, url } = await createReportCheckoutSession({
    reportId: "00000000-0000-4000-8000-000000000001",
    customerEmail: "stripe-test@example.local",
    accessToken: "test-token-not-used-by-stripe",
  });

  console.log("Checkout session created:", sessionId);
  console.log("Checkout URL:", url);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});