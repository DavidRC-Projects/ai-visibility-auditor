/**
 * End-to-end: create pending report + Checkout session, simulate paid webhook via HTTP.
 */
import "./register-server-only.ts";
import { config } from "dotenv";
import Stripe from "stripe";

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
  const { getStripeSecretKey } = await import("../src/lib/stripe/secret-key.ts");
  const { createPendingReportWithCheckout } = await import(
    "../src/lib/intake/create-pending-report.ts"
  );
  const { createAdminClient } = await import("../src/lib/supabase/admin.ts");

  const secret = getStripeSecretKey();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  const appUrl = process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "");

  if (!secret || !webhookSecret || !appUrl) {
    throw new Error(
      "Need Strip_Key, STRIPE_WEBHOOK_SECRET, NEXT_PUBLIC_APP_URL in .env.local (run stripe listen --print-secret)",
    );
  }

  const created = await createPendingReportWithCheckout({
    businessName: "Stripe Webhook E2E",
    websiteUrl: "https://example.com",
    industry: "Plumbing",
    location: "London",
    customerEmail: `stripe-webhook-${Date.now()}@example.local`,
    userId: requireScriptUserId(),
  });

  if (!created.ok) {
    throw new Error(created.reason);
  }

  const admin = createAdminClient();
  const { data: report } = await admin
    .from("reports")
    .select("id, stripe_checkout_session_id, status")
    .eq("access_token_hash", (await import("../src/lib/reports/access-token.ts")).hashReportAccessToken(created.accessToken))
    .single();

  if (!report?.stripe_checkout_session_id) {
    throw new Error("Report missing checkout session");
  }

  const sessionId = report.stripe_checkout_session_id;
  console.log("Report id:", report.id);
  console.log("Checkout session:", sessionId);
  console.log("Status (before):", report.status);

  const event: Stripe.Event = {
    id: `evt_test_e2e_${Date.now()}`,
    object: "event",
    api_version: "2024-11-20.acacia",
    created: Math.floor(Date.now() / 1000),
    livemode: false,
    pending_webhooks: 0,
    request: { id: null, idempotency_key: null },
    type: "checkout.session.completed",
    data: {
      object: {
        id: sessionId,
        object: "checkout.session",
        payment_status: "paid",
        metadata: { report_id: report.id },
        payment_intent: "pi_test_e2e",
      } as Stripe.Checkout.Session,
    },
  };

  const stripe = new Stripe(secret);
  const payload = JSON.stringify(event);
  const signature = stripe.webhooks.generateTestHeaderString({
    payload,
    secret: webhookSecret,
  });

  const response = await fetch(`${appUrl}/api/stripe/webhook`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "stripe-signature": signature,
    },
    body: payload,
  });

  const body = await response.text();
  if (!response.ok) {
    throw new Error(`Webhook HTTP ${response.status}: ${body}`);
  }

  const { data: after } = await admin
    .from("reports")
    .select("status")
    .eq("id", report.id)
    .single();

  console.log("Webhook response:", response.status, body || "(empty)");
  console.log("Status (after):", after?.status);

  if (after?.status !== "paid" && after?.status !== "queued" && after?.status !== "crawling") {
    throw new Error(`Expected pipeline to start; status is ${after?.status}`);
  }

  console.log("OK — payment webhook accepted and report queued.");
  console.log("Status page:", `${appUrl}/reports/${created.accessToken}`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});