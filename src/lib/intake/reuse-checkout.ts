import "server-only";

import { generateReportAccessToken } from "@/src/lib/reports/access-token";
import { persistReportAccessToken } from "@/src/lib/reports/store-token";
import { createAdminClient } from "@/src/lib/supabase/admin";
import { getStripe } from "@/src/lib/stripe/client";
import { isCheckoutSessionOpen } from "@/src/lib/stripe/checkout";
import { isStripePaymentsEnabled } from "@/src/lib/payments/config";

export async function reuseOpenPendingCheckout(options: {
  customerEmail: string;
  websiteHost: string;
  userId: string;
}): Promise<{ checkoutUrl: string; accessToken: string } | null> {
  if (!isStripePaymentsEnabled()) {
    return reuseOpenPendingReportDev(options);
  }

  const admin = createAdminClient();
  const email = options.customerEmail.toLowerCase();

  const { data: businesses } = await admin
    .from("businesses")
    .select("id")
    .eq("customer_email", email)
    .eq("website_host", options.websiteHost)
    .eq("user_id", options.userId)
    .limit(1);

  if (!businesses?.length) {
    return null;
  }

  const { data: reports } = await admin
    .from("reports")
    .select("id, stripe_checkout_session_id")
    .eq("business_id", businesses[0].id)
    .eq("user_id", options.userId)
    .eq("status", "pending_payment")
    .not("stripe_checkout_session_id", "is", null)
    .order("created_at", { ascending: false })
    .limit(1);

  const report = reports?.[0];
  if (!report?.stripe_checkout_session_id) {
    return null;
  }

  const open = await isCheckoutSessionOpen(report.stripe_checkout_session_id);
  if (!open) {
    return null;
  }

  const stripe = getStripe();
  const session = await stripe.checkout.sessions.retrieve(
    report.stripe_checkout_session_id,
  );
  if (!session.url) {
    return null;
  }

  const accessToken = generateReportAccessToken();
  await persistReportAccessToken(report.id, accessToken);

  return { checkoutUrl: session.url, accessToken };
}

async function reuseOpenPendingReportDev(options: {
  customerEmail: string;
  websiteHost: string;
  userId: string;
}): Promise<{ checkoutUrl: string; accessToken: string } | null> {
  const admin = createAdminClient();
  const email = options.customerEmail.toLowerCase();

  const { data: businesses } = await admin
    .from("businesses")
    .select("id")
    .eq("customer_email", email)
    .eq("website_host", options.websiteHost)
    .eq("user_id", options.userId)
    .limit(1);

  if (!businesses?.length) {
    return null;
  }

  const { data: reports } = await admin
    .from("reports")
    .select("id")
    .eq("business_id", businesses[0].id)
    .eq("user_id", options.userId)
    .eq("status", "pending_payment")
    .order("created_at", { ascending: false })
    .limit(1);

  const report = reports?.[0];
  if (!report) {
    return null;
  }

  const accessToken = generateReportAccessToken();
  await persistReportAccessToken(report.id, accessToken);

  return { checkoutUrl: "", accessToken };
}