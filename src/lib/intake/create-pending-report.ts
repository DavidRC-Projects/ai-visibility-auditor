import "server-only";

import {
  generateReportAccessToken,
  hashReportAccessToken,
} from "@/src/lib/reports/access-token";
import { persistReportAccessToken } from "@/src/lib/reports/store-token";
import { createAdminClient } from "@/src/lib/supabase/admin";
import { normalizeWebsiteHost } from "@/src/lib/url/normalize";
import { REPORT_CURRENCY, REPORT_PRICE_PENCE } from "@/src/lib/payments/constants";
import { reportExpiresAt } from "@/src/lib/reports/retention";
import { createReportCheckoutSession } from "@/src/lib/stripe/checkout";
import { createPendingReportCore, type CreatePendingReportInput } from "./create-pending-report-core";

export type { CreatePendingReportInput };

export async function createPendingReportWithoutStripe(
  input: CreatePendingReportInput,
): Promise<{ ok: true; accessToken: string }> {
  const { reportId, accessToken } = await createPendingReportCore(
    input,
    `local_dev_${crypto.randomUUID()}`,
    false,
  );

  const { sendIntakeLinkEmail } = await import("@/src/lib/email/send-intake-link");
  await sendIntakeLinkEmail({
    reportId,
    to: input.customerEmail,
    accessToken,
    businessName: input.businessName,
    stripeCheckoutRequired: false,
  });

  return { ok: true, accessToken };
}

export async function createPendingReportWithCheckout(
  input: CreatePendingReportInput,
): Promise<
  | { ok: true; checkoutUrl: string; accessToken: string }
  | { ok: false; reason: string }
> {
  const admin = createAdminClient();
  const websiteHost = normalizeWebsiteHost(new URL(input.websiteUrl).hostname);
  const customerEmail = input.customerEmail.toLowerCase();

  const accessToken = generateReportAccessToken();
  const accessTokenHash = hashReportAccessToken(accessToken);
  const expiresAt = reportExpiresAt().toISOString();

  const { data: business, error: businessError } = await admin
    .from("businesses")
    .insert({
      name: input.businessName,
      website_url: input.websiteUrl,
      website_host: websiteHost,
      industry: input.industry,
      location: input.location,
      service_focus: input.serviceFocus ?? null,
      customer_email: customerEmail,
      user_id: input.userId,
    })
    .select("id")
    .single();

  if (businessError || !business) {
    throw new Error(`Failed to create business: ${businessError?.message}`);
  }

  const { data: report, error: reportError } = await admin
    .from("reports")
    .insert({
      business_id: business.id,
      customer_email: customerEmail,
      user_id: input.userId,
      status: "pending_payment",
      access_token_hash: accessTokenHash,
      expires_at: expiresAt,
      free_scan_id: input.freeScanId ?? null,
    })
    .select("id")
    .single();

  if (reportError || !report) {
    throw new Error(`Failed to create report: ${reportError?.message}`);
  }

  const { sessionId, url: checkoutUrl } = await createReportCheckoutSession({
    reportId: report.id,
    customerEmail,
    accessToken,
    freeScanId: input.freeScanId,
  });

  const { error: paymentError } = await admin.from("payments").insert({
    report_id: report.id,
    user_id: input.userId,
    amount_pence: REPORT_PRICE_PENCE,
    currency: REPORT_CURRENCY,
    stripe_checkout_session_id: sessionId,
    status: "pending",
  });

  if (paymentError) {
    throw new Error(`Failed to create payment: ${paymentError.message}`);
  }

  const { error: updateReportError } = await admin
    .from("reports")
    .update({ stripe_checkout_session_id: sessionId })
    .eq("id", report.id);

  if (updateReportError) {
    throw new Error(`Failed to link checkout session: ${updateReportError.message}`);
  }

  await persistReportAccessToken(report.id, accessToken);

  const { sendIntakeLinkEmail } = await import("@/src/lib/email/send-intake-link");
  await sendIntakeLinkEmail({
    reportId: report.id,
    to: customerEmail,
    accessToken,
    businessName: input.businessName,
    stripeCheckoutRequired: true,
    checkoutUrl,
  });

  return { ok: true, checkoutUrl, accessToken };
}