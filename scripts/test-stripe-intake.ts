/**
 * Create a real pending report + Stripe Checkout session in Supabase.
 */
import "./register-server-only.ts";
import { config } from "dotenv";

config({ path: ".env.local" });

function requireScriptUserId(): string {
  const id = process.env.SCRIPT_AUTH_USER_ID?.trim();
  if (!id) {
    throw new Error(
      "Set SCRIPT_AUTH_USER_ID in .env.local to a Supabase auth user id (create one via signup).",
    );
  }
  return id;
}

async function main() {
  const { createPendingReportWithCheckout } = await import(
    "../src/lib/intake/create-pending-report.ts"
  );

  const created = await createPendingReportWithCheckout({
    businessName: "Stripe E2E Test Plumbing",
    websiteUrl: "https://example.com",
    industry: "Plumbing",
    location: "London",
    customerEmail: `stripe-e2e-${Date.now()}@example.local`,
    serviceFocus: "Leaks",
    userId: requireScriptUserId(),
  });

  if (!created.ok) {
    throw new Error(created.reason);
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ?? "http://localhost:3000";
  console.log("Status token (private):", created.accessToken);
  console.log("Status page:", `${appUrl}/reports/${created.accessToken}`);
  console.log("Checkout URL:", created.checkoutUrl);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});